// ===== the king without his armour: his smoke goes into the woman by the throne and he fights with her two blades.
// The game knows nothing of it: every rule, blow and wound stays with the king's own state S. His control skeleton (kinganim.js) goes on working unseen and says where
// the feet stand and what a scene asks of the hands; here a body of another build answers it with movements of her own
import * as THREE from 'three';
import {makeBody,makeStand,LADY} from './lady.js';
import {scene,cam,basic} from './world.js';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,atan2,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a));
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),QT=()=>new THREE.Quaternion(),UP=V(0,1,0),AX=V(1,0,0),FORE=V(0,0,1);
const {B,J,OFF,SIDE,PAR,look,qe}=LADY,NB=PAR.length;
// KS: one measure of her clay in the measures of the hero's group (1.12 in the world); BS: her trunk and arms against those of the armour
const KS=1.12/1.2,BS=.70,KSH=V(0,1.625,-.005),SH=V(0,.19,-.012),PALM=.072,LEG=SIDE[0].l1+SIDE[0].l2,BLADE=.60;

// ---- the blows. The time, the hit and the strength are those of the king's own blow with the same name; the movement is hers.
// a key: time, trunk [turn, lean, tilt, crouch, step forward], right hand [from the middle of the shoulders: x to her left, y, z; where the blade points], left hand the same
// sp: a turn of the whole body [from, to, turns], fl: a somersault, hop: a leap [from, to, height], legs: a foot that leaves the ground [weight, side, height, forward]
const G=[[0,.02,0,.05,0],[-.17,-.16,.30,.10,.62,.78],[.12,.02,.36,-.30,.85,.42]],mirror=k=>[-k[0],k[1],-k[2],k[3],k[4],k[5],k[6]];
const M=(t,b,r)=>[t,b,r,[-r[0],r[1],r[2],-r[3],r[4],r[5]]];// both hands alike
export const MOVES={
 // two blades one after the other, from right to left
 right:{k:[[.24,[-.95,-.04,.06,.06,-.02],[-.44,.16,-.06,-.6,.55,-.58],[-.10,.06,.34,-.72,.35,.55]],[.40,[-.30,.08,.02,.12,.06],[-.34,.05,.36,-.62,.05,.78],[.16,-.02,.42,.35,.0,.94]],[.49,[.22,.14,-.03,.15,.14],[.02,-.04,.50,.30,-.06,.95],[.40,-.06,.22,.94,-.05,.30]],[.60,[.80,.14,-.07,.14,.14],[.34,-.12,.32,.95,-.18,.18],[.44,-.08,-.12,.72,-.10,-.70]],[.76,[.95,.09,-.05,.10,.08],[.38,-.12,.20,.90,-.10,-.40],[.40,-.06,-.18,.55,.10,-.82]],[1,[.30,.03,0,.05,0],[-.02,-.14,.34,.35,.62,.70],[.26,.00,.26,.35,.80,.45]]]},
 // and back: the left one opens, the right one follows with the back of the hand
 left:{k:[[.24,[.95,.02,-.06,.08,-.02],[.24,.00,.30,.80,.30,.50],[.44,.16,-.06,.6,.55,-.58]],[.40,[.32,.08,-.02,.13,.06],[-.04,.0,.46,.10,.05,.99],[.34,.05,.36,.62,.05,.78]],[.49,[-.20,.12,.03,.14,.14],[-.36,.02,.30,-.84,.08,.54],[-.02,-.04,.50,-.30,-.06,.95]],[.60,[-.78,.10,.07,.10,.14],[-.47,.10,.0,-.88,.22,-.42],[-.34,-.12,.32,-.95,-.18,.18]],[.76,[-.95,.05,.06,.07,.08],[-.44,.16,-.10,-.62,.44,-.64],[-.38,-.12,.20,-.90,-.10,-.40]],[1,[-.25,.02,0,.05,0],[-.24,-.04,.24,-.10,.75,.62],[.0,-.06,.34,-.30,.80,.50]]]},
 // the scissors: both from above crosswise
 cross:{k:[M(.30,[0,-.24,0,-.02,-.05],[-.34,.40,.02,-.35,.72,-.60]),M(.42,[0,-.06,0,.03,.06],[-.28,.36,.32,-.30,.86,.40]),M(.51,[0,.24,0,.15,.18],[.02,.02,.47,.42,-.28,.86]),M(.60,[0,.38,0,.24,.18],[.28,-.30,.32,.80,-.58,.10]),M(.78,[0,.34,0,.22,.14],[.32,-.34,.14,.80,-.52,-.32]),M(1,[0,.06,0,.06,0],[-.04,-.10,.34,.30,.80,.50])]},
 // from the ground up, a small leap at the end
 rise:{hop:[.42,.86,.20],k:[M(.30,[-.10,.52,0,.36,0],[-.26,-.50,-.04,-.20,-.50,-.85]),M(.42,[-.05,.36,0,.30,.10],[-.18,-.44,.32,-.05,-.50,.86]),M(.50,[0,.05,0,.10,.18],[-.10,-.04,.48,.05,.35,.94]),M(.60,[0,-.26,0,-.02,.14],[-.18,.38,.30,-.10,.98,.10]),M(.78,[0,-.30,0,-.02,.06],[-.30,.44,.02,-.40,.80,-.45]),M(1,[0,.0,0,.05,0],[-.18,.0,.28,-.12,.80,.58])]},
 // both blades turned down, from above with the whole weight
 chop:{hop:[.18,.55,.34],k:[M(.22,[0,.20,0,.20,-.05],[-.26,-.34,.02,-.2,-.6,-.75]),M(.38,[0,-.30,0,-.05,.0],[-.14,.45,.0,.05,-.25,.97]),M(.48,[0,-.12,0,-.04,.10],[-.13,.42,.24,.06,-.55,.83]),M(.56,[0,.34,0,.22,.20],[-.09,.0,.46,.05,-.97,.25]),M(.63,[0,.62,0,.42,.20],[-.09,-.34,.36,.03,-1,.05]),M(.84,[0,.60,0,.42,.18],[-.09,-.36,.35,.03,-1,.02]),M(1,[0,.16,0,.12,0],[-.16,-.14,.32,-.05,.55,.84])]},
 // a dancer's turn on one foot, the blades like wings
 spin:{sp:[.20,.80,1],legs:[[1,[[.24,0,.08,.0,.0],[.38,1,.04,.52,.16],[.66,1,.04,.52,.16],[.82,0,.10,.0,.05]]]],k:[[.20,[-.75,.06,.05,.20,0],[-.36,.0,.18,-.55,.40,-.72],[-.02,-.06,.34,-.85,.10,.50]],[.36,[-.10,.0,.06,.02,.05],[-.47,.05,.10,-.97,.05,.22],[.46,-.02,-.10,.95,.05,-.30]],[.62,[.05,-.04,.05,.0,.05],[-.48,.08,.08,-.97,.10,.20],[.48,.06,-.06,.97,.10,-.20]],[.82,[.40,.10,-.04,.16,.04],[-.26,-.10,.34,-.35,-.05,.94],[.46,-.10,.0,.85,-.25,-.45]],[1,[.10,.03,0,.05,0],[-.17,-.14,.30,.08,.65,.76],[.14,.0,.35,-.22,.85,.46]]]},
 // the right blade and at once the left one, straight before her
 thrust:{k:[[.30,[-.85,-.04,.02,.12,-.06],[-.26,-.10,-.20,.04,.10,.99],[.06,.0,.40,-.10,.35,.93]],[.44,[.35,.22,0,.22,.26],[-.02,.02,.56,.02,.0,1],[.26,-.12,.02,.05,.05,1]],[.50,[.55,.26,0,.24,.30],[-.01,.02,.58,.0,.0,1],[.26,-.14,-.10,.05,.05,1]],[.62,[-.50,.26,0,.24,.30],[-.28,-.08,.0,-.05,.05,1],[.01,.04,.58,.0,.02,1]],[.74,[-.50,.24,0,.22,.26],[-.28,-.08,.0,-.05,.10,1],[.01,.04,.56,.0,.02,1]],[1,[0,.03,0,.05,0],G[1],G[2]]]},
 // over their heads: a somersault, and down with both blades
 leap:{fl:[.20,.58,1],tuck:[.18,.60],k:[M(.17,[0,.36,0,.34,0],[-.30,-.40,-.22,-.15,-.35,-.92]),M(.30,[0,.10,0,.0,.05],[-.20,.30,.30,-.10,.70,.70]),M(.44,[0,.30,0,.10,.10],[-.12,-.05,.36,.45,.30,.84]),M(.57,[0,-.10,0,.0,.14],[-.13,.44,.20,.05,-.40,.90]),M(.64,[0,.42,0,.26,.18],[-.09,.0,.46,.04,-.95,.30]),M(.69,[0,.70,0,.44,.18],[-.10,-.38,.34,.03,-1,.05]),M(.87,[0,.68,0,.43,.16],[-.10,-.38,.34,.03,-1,.03]),M(1,[0,.16,0,.12,0],[-.16,-.14,.32,-.05,.55,.84])]},
 // the heavy blow: up with a turn, and both blades go into the ground
 slam:{sp:[.02,.30,1],hop:[.0,.35,.95],tuck:[.03,.31],k:[M(.07,[0,-.10,0,.0,0],[-.30,.36,.08,-.45,.80,-.30]),M(.24,[0,-.24,0,-.04,.05],[-.13,.46,.14,.05,-.30,.95]),M(.33,[0,.30,0,.18,.10],[-.10,.06,.44,.04,-.92,.38]),M(.40,[0,.74,0,.48,.12],[-.11,-.42,.32,.03,-1,.02]),M(.78,[0,.70,0,.47,.12],[-.11,-.42,.32,.03,-1,.0]),M(1,[0,.12,0,.10,0],[-.16,-.14,.32,-.05,.55,.84])]},
 // the last one is down: the blood is thrown off, the blade turns round the fingers, the hair goes back over the shoulder
 flick:{tw:[.44,.86,2],k:[[.26,[.35,-.02,-.02,.02,0],[.10,.10,.40,.50,.70,.50],[.32,-.30,.06,.3,-.6,.74]],[.36,[-.15,.05,.04,.04,0],[-.36,-.12,.34,-.60,.05,.80],[.32,-.30,.05,.3,-.6,.74]],[.46,[-.42,.06,.08,.05,0],[-.46,-.30,.08,-.80,-.58,.12],[.30,-.10,.14,.3,-.2,.93]],[.70,[-.30,-.05,.06,.02,0],[-.36,-.28,.16,-.35,-.40,.85],[.17,.20,.10,.35,-.70,-.62]],[1,[-.08,-.02,.02,.02,0],[-.34,-.40,.10,-.15,-.60,.78],[.34,-.34,.05,.20,-.60,.77]]]},
 // out of the dash: under the arms and up, turning
 dcut:{sp:[.14,.62,1],hop:[.36,.84,.24],k:[[.16,[-.70,.50,.08,.42,.05],[-.36,-.40,.0,-.60,-.35,-.72],[-.06,-.30,.34,-.85,-.10,.52]],[.32,[-.30,.40,.05,.36,.14],[-.38,-.34,.26,-.85,-.30,.45],[.38,-.24,.12,.90,-.20,.38]],[.42,[.10,.16,.0,.18,.20],[-.20,-.06,.46,-.30,.10,.95],[.44,-.02,.10,.95,.20,.20]],[.54,[.40,-.14,-.06,.0,.12],[.08,.34,.38,.30,.90,.32],[.44,.20,-.08,.80,.50,-.35]],[.76,[.45,-.20,-.06,.0,.04],[.12,.44,.12,.35,.80,-.48],[.42,.16,-.10,.70,.55,-.45]],[1,[.10,.0,0,.05,0],G[1],G[2]]]},
 // the scissors down, then a turn and both blades with the back of the hand
 twin:{sp:[.50,.74,1],legs:[[0,[[.50,0,.06,.0,.0],[.58,1,.10,.30,-.12],[.68,1,.10,.30,-.12],[.78,0,.10,.0,.05]]]],k:[M(.24,[0,-.24,0,-.02,-.05],[-.34,.40,.02,-.35,.72,-.60]),M(.34,[0,-.04,0,.04,.08],[-.28,.36,.32,-.30,.86,.40]),M(.42,[0,.26,0,.17,.18],[.02,.02,.47,.42,-.28,.86]),[.50,[.50,.32,0,.24,.16],[.32,-.28,.26,.90,-.40,.0],[.36,-.24,.14,.70,-.40,-.58]],[.58,[.30,.10,0,.12,.10],[.20,-.08,.36,.80,.05,.55],[.40,-.02,.12,.95,.10,-.10]],[.665,[-.15,.06,.04,.08,.16],[-.30,.06,.38,-.70,.12,.70],[.02,.0,.48,-.10,.10,.99]],[.76,[-.70,-.06,.08,.05,.10],[-.47,.16,.0,-.85,.35,-.40],[-.32,.06,.32,-.94,.20,.20]],[.86,[-.80,-.06,.08,.05,.05],[-.44,.18,-.08,-.65,.55,-.52],[-.34,.04,.26,-.92,.25,-.05]],[1,[-.20,.0,0,.05,0],[-.20,-.06,.28,-.05,.70,.70],[.05,-.02,.36,-.30,.82,.48]]]},
 // low over the ground: a leg goes round like a scythe, the blades behind it
 sweep:{sp:[.26,.80,1],legs:[[1,[[.26,0,-.10,.0,.0],[.38,1,-.12,.06,.66],[.66,1,-.12,.06,.68],[.84,0,-.10,.0,.0]]]],k:[[.26,[-.80,.30,.05,.30,0],[-.38,-.24,-.02,-.62,.10,-.78],[-.04,-.24,.36,-.85,.0,.52]],[.40,[-.30,.44,.02,.46,.02],[-.42,-.36,.18,-.95,-.15,.28],[.38,-.40,.10,.92,-.20,.30]],[.50,[.0,.46,0,.48,.05],[-.38,-.34,.28,-.80,-.10,.60],[.42,-.38,.0,.97,-.10,-.10]],[.64,[.20,.42,0,.46,.05],[-.36,-.30,.28,-.80,.0,.60],[.44,-.34,-.06,.95,.0,-.30]],[.82,[.50,.18,-.03,.22,.04],[.05,-.08,.42,.60,.10,.80],[.44,-.02,.02,.90,.20,-.40]],[1,[.10,.03,0,.05,0],G[1],G[2]]]},
 // the heel, high, out of a turn
 kick:{sp:[.06,.42,1],legs:[[1,[[.18,0,-.08,.0,-.1],[.30,1,-.06,.55,.16],[.44,1,-.02,1.22,.68],[.54,1,.02,1.24,.66],[.70,1,-.06,.50,.30],[.88,0,-.10,.0,.0]]]],k:[[.14,[-.60,.08,.04,.14,0],[-.28,-.06,.24,-.30,.60,.74],[-.02,.0,.34,-.80,.40,.45]],[.32,[-.20,-.10,.06,.04,.0],[-.34,-.10,.08,-.60,-.10,-.79],[.30,.04,.20,.60,.60,.53]],[.44,[.30,-.52,.10,.0,.04],[-.36,-.20,-.24,-.50,-.45,-.74],[.42,.06,.12,.86,.30,.41]],[.56,[.30,-.50,.10,.0,.04],[-.36,-.18,-.22,-.50,-.45,-.74],[.42,.06,.12,.86,.30,.41]],[.74,[.10,-.05,.02,.10,.03],[-.26,-.10,.20,-.20,.50,.84],[.22,.0,.30,.10,.80,.59]],[1,[0,.03,0,.05,0],G[1],G[2]]]}};
const NK=18;for(const n in MOVES){const s=MOVES[n];s.n=n;s.f=s.k.map(q=>[...q[1],0,...q[2].slice(0,3),...V(...q[2].slice(3)).normalize().toArray(),...q[3].slice(0,3),...V(...q[3].slice(3)).normalize().toArray()]);
  s.m=s.f.map((v,i)=>v.map((x,c)=>{const a=s.f[i-1],b=s.f[i+1];if(!a||!b||(b[c]-x)*(x-a[c])<=0)return 0;const m=(b[c]-a[c])/(s.k[i+1][0]-s.k[i-1][0]),l=3*min(abs((b[c]-x)/(s.k[i+1][0]-s.k[i][0])),abs((x-a[c])/(s.k[i][0]-s.k[i-1][0])));return Math.sign(m)*min(abs(m),l)}))}
const flow=(s,t,o)=>{const K=s.k;let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=cl((t-K[i][0])/h),u2=u*u,u3=u2*u,A=s.f[i],C=s.f[i+1],m=s.m[i],n=s.m[i+1];for(let c=0;c<NK;c++)o[c]=(2*u3-3*u2+1)*A[c]+(u3-2*u2+u)*h*m[c]+(3*u2-2*u3)*C[c]+(u3-u2)*h*n[c];return o};
const track=(K,u,o)=>{let j=0;while(j<K.length-2&&u>K[j+1][0])j++;const a=K[j],b=K[j+1],e=sm((u-a[0])/(b[0]-a[0]));for(let c=0;c<4;c++)o[c]=mix(a[c+1],b[c+1],e);return o};

// ---- how she holds her hands when she does not strike: the wrist from the joint of the breast (x to her own side), the blade, the elbow
const P_={
 walk:[[.300,-.335,.05, .16,-.60,.78, .60,-.10,-.75],[.300,-.335,.05, .16,-.60,.78, .60,-.10,-.75]],
 // running she draws the blades behind her like two tails
 run:[[.285,-.150,-.285, .30,-.10,-.95, .80,.20,-.50],[.285,-.150,-.285, .30,-.10,-.95, .80,.20,-.50]],
 // left side forward: the left blade shows the way, the right one waits by the cheek, turned down
 fight:[[-.02,.115,.400, -.05,.80,.60, .85,-.52,-.05],[.225,.205,.140, -.30,-.42,.86, .85,-.30,-.42]],
 dash:[[.250,-.02,-.330, .22,.10,-.97, .75,.35,-.40],[.250,-.02,-.330, .22,.10,-.97, .75,.35,-.40]],
 air:[[.455,.255,.02, .62,.70,-.30, .30,-.30,-.90],[.455,.255,.02, .62,.70,-.30, .30,-.30,-.90]],
 fall:[[.420,.475,.06, .35,.90,-.20, .60,-.30,-.70],[.420,.475,.06, .35,.90,-.20, .60,-.30,-.70]],
 cheer:[[.232,-.205,-.045, .10,-.50,-.86, .98,.02,-.22],[.170,.640,.08, -.05,1,.10, .80,-.30,.10]],
 wound:[[.225,-.250,.235, .60,-.50,.62, .85,.10,-.30],[.110,-.190,.330, .0,-1,.10, .80,-.20,-.50]],
 // the heavy blow gathers: both blades crossed behind the head
 wind:[[.095,.375,.02, -.45,.40,-.80, .80,.20,.40],[.095,.375,.02, -.45,.40,-.80, .80,.20,.40]],
 // the smoke has come in: she is thrown open, then she looks at her own hands
 wake:[[.440,.020,-.12, .75,-.50,-.40, .30,-.30,-.90],[.440,.020,-.12, .75,-.50,-.40, .30,-.30,-.90]]};

// ---- a light trail behind each blade, longer than the blade itself: the smoke of the king goes after the steel
const TN=72;const ribbon=()=>{const g=new THREE.BufferGeometry(),p=new Float32Array(TN*9),c=new Float32Array(TN*9);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));const ix=[];for(let i=0;i<TN-1;i++)for(let j=0;j<2;j++){const q=i*3+j;ix.push(q,q+1,q+3,q+1,q+4,q+3)}g.setIndex(ix);const m=new THREE.Mesh(g,basic(0xffffff,{vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;m.visible=false;m.renderOrder=4;scene.add(m);return{m,g,p,c,path:[],lp:null,lq:null}};
// ---- the sword of smoke: in the scenes the point has to go through, and two short blades would not reach
const ghostStuff=()=>{const m=new THREE.ShaderMaterial({uniforms:{t:{value:0},a:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'varying vec3 q;varying float r;void main(){q=position;vec4 e=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);r=1.-abs(dot(n,normalize(-e.xyz)));gl_Position=projectionMatrix*e;}',
  fragmentShader:'uniform float t,a;varying vec3 q;varying float r;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float y=q.y,s=n(vec2(q.x*40.+q.z*30.,y*9.-t*5.))*.65+n(vec2(q.x*90.,y*22.-t*9.))*.35;float k=a*smoothstep(.0,.25,y)*(.25+.9*r)*(.35+.9*s);gl_FragColor=vec4(mix(vec3(1.5,.30,.05),vec3(1.7,1.0,.55),r*r)*k,1.);}'});return m};

// k: the king whose movements she answers, rig: his makeKing. own: the player himself
export function makeShade({king,rig,far,own=false}){
  const O=makeBody(king.g,{scale:KS,far}),{P,Q,place,bend}=O,stand=makeStand(O),st=rig.st;O.off=true;O.hang();
  const qa=QT(),qb=QT(),qc=QT(),qi=QT(),kb=QT(),kh=QT(),a=V(),b=V(),c=V(),d=V(),w=V(),C=V(),n0=V(),pn=V(),f=V(),tn=V(),tt=V(),el=V(),im=new THREE.Matrix4();
  const arms=[king.armL,king.armR],legs=[king.legL,king.legR],hp=arms.map(q=>q.hand.position.clone()),kp=[V(),V()],kank=[V(),V()],kft=[QT(),QT()],kkn=[V(),V()],khip=[V(),V()];
  const cur=[0,1].map(i=>P_.walk[i].slice()),vel=[0,1].map(()=>new Float64Array(9)),bo=[0,0,0,0,0],row=new Array(NK).fill(0),lg=[0,0,0,0],hs=[0,0],th=[0,0],thv=[null,null],Qs=Q.map(()=>QT()),Qp=Q.map(()=>QT()),hipS=V(),hipP=V(),hd=[0,0,0],lift=[0,0];
  let on=false,idle=0,fade=0,mode='',sw=null,ut=0,need=0,T=0,wakeT=9,glow=0,ghostA=0,blink=2,bl=0,looked=0,spun=0,row0=null,flipA=0,far_=0,lastOn=0;
  const ghost=new THREE.Mesh((()=>{const g=new THREE.OctahedronGeometry(1,1);g.scale(.036,.70,.010);g.translate(0,.74,0);g.computeVertexNormals();return g})(),ghostStuff());ghost.visible=false;ghost.renderOrder=5;king.sword.add(ghost);
  const rib=[ribbon(),ribbon()];
  // ---- hair and cloth: chains that hang in the world and are pulled after her
  const chain=(ids,tip,base,o)=>({ids,o,n:ids.length+1,base,rest:ids.map((id,i)=>i<ids.length-1?OFF[ids[i+1]].clone():V(...tip)),len:ids.map((id,i)=>(i<ids.length-1?OFF[ids[i+1]].length():V(...tip).length())),p:Array.from({length:ids.length+1},()=>V()),q:Array.from({length:ids.length+1},()=>V()),ok:false});
  const CH=[chain([B.hb1,B.hb2,B.hb3],[0,-.17,-.005],'head',{st:.10,g:6,back:1}),chain([B.hfL,B.hgL],[.008,-.19,.01],'head',{st:.16,g:6,front:1}),chain([B.hfR,B.hgR],[-.008,-.19,.01],'head',{st:.16,g:6,front:1}),chain([B.lf1,B.lf2,B.lf3],[0,-.13,.004],'hips',{st:.09,g:9,leg:1}),chain([B.lb1,B.lb2,B.lb3],[0,-.13,0],'hips',{st:.09,g:9,leg:-1})];
  const gm=new THREE.Matrix4(),gi=new THREE.Matrix4(),gq=QT(),wq=QT();let ls=null;
  function cloth(dt){O.g.updateWorldMatrix(true,false);gm.copy(O.g.matrixWorld);gi.copy(gm).invert();O.g.getWorldQuaternion(gq);const S0=1.12;const n=dt>0?min(4,Math.ceil(dt/.0125)):0,h=n?dt/n:0;
    c.copy(P[B.hips]).applyMatrix4(gm);const jump=!ls||c.distanceTo(ls)>1.6;ls=(ls||V()).copy(c);
    for(const k of CH){let bq=k.base==='head'?Q[B.head]:Q[B.hips];if(k.o.leg){let l=0;qb.copy(bq).invert();for(const e of SIDE){b.copy(P[e.sh]).sub(P[e.th]).applyQuaternion(qb);l=max(l,k.o.leg*atan2(b.z,-b.y))}bq=qc.copy(bq).multiply(qb.setFromAxisAngle(AX,-k.o.leg*max(0,min(l,1.9)-.1)))}const root=place(k.ids[0])||P[k.ids[0]];const R=k.R=k.R||k.p.map(()=>V());R[0].copy(P[k.ids[0]]);for(let i=0;i<k.ids.length;i++){qa.copy(bq);if(k.base==='head')qa.slerp(Q[B.chest],i?.62:.10);(k.bq=k.bq||k.ids.map(()=>QT()))[i].copy(qa);R[i+1].copy(k.rest[i]).applyQuaternion(qa).add(R[i])}
      for(const r of R)r.applyMatrix4(gm);if(!k.ok||jump){k.ok=true;k.p.forEach((p,i)=>{p.copy(R[i]);k.q[i].copy(R[i])})}
      a.copy(k.p[0]);for(let s=0;s<n;s++){k.p[0].copy(a).lerp(R[0],(s+1)/n);for(let i=1;i<k.n;i++){const p=k.p[i],q=k.q[i];d.copy(p).sub(q).multiplyScalar(exp(-h*(k.o.leg?2.4:2.0)));const m=S0*.16;if(d.length()>m)d.setLength(m);q.copy(p);p.add(d);p.y-=k.o.g*h*h;p.lerp(R[i],1-exp(-h*60*(i<2&&!k.o.leg?1.1:k.o.leg?.16:k.o.st/i)))}
        for(let it=0;it<3;it++)for(let i=1;i<k.n;i++){const p=k.p[i];if(i<2&&!k.o.leg)continue;
          // nothing goes through her: the back, the breast, the thighs
          w.copy(p).applyMatrix4(gi);let mv=false;if(k.o.back||k.o.front){b.copy(w).sub(P[B.chest]).applyQuaternion(qb.copy(Q[B.chest]).invert());b.y-=.06;const f_=sqrt(max(.05,1-(b.y/.34)**2)),rx=.165*f_,rz=(k.o.back?.150:.165)*f_,e=hypot(b.x/rx,b.z/rz),in_=e<1&&abs(b.y)<.32;if(in_){if(k.o.back){b.z=-rz*sqrt(max(0,1-min(.98,(b.x/rx)**2)))}else b.z=max(b.z,rz*sqrt(max(0,1-min(.98,(b.x/rx)**2))));b.y+=.06;w.copy(b).applyQuaternion(Q[B.chest]).add(P[B.chest]);mv=true}}
          else for(const e of SIDE)for(const [i0,i1,r0,r1] of[[e.th,e.sh,.100,.075],[e.sh,e.ft,.075,.065]]){b.copy(P[i1]).sub(P[i0]);const l2=b.lengthSq(),u=cl(d.copy(w).sub(P[i0]).dot(b)/l2);b.multiplyScalar(u).add(P[i0]);const r=mix(r0,r1,u);d.copy(w).sub(b);const l=d.length();if(l<r){n0.set(0,0,k.o.leg).applyQuaternion(Q[B.hips]);d.multiplyScalar(1/(l||1)).lerp(n0,.6).normalize();w.copy(b).addScaledVector(d,r);mv=true}}
          if(mv)p.copy(w).applyMatrix4(gm);
          d.copy(p).sub(k.p[i-1]);const L=k.len[i-1]*S0;p.copy(k.p[i-1]).addScaledVector(d.normalize(),L)}}
      // the bones lie along the chain
      qi.copy(gq).invert();for(let i=0;i<k.ids.length;i++){d.copy(k.p[i+1]).sub(k.p[i]).applyQuaternion(qi).normalize();b.copy(k.rest[i]).applyQuaternion(k.bq[i]).normalize();const id=k.ids[i];if(i)place(id);Q[id].copy(qa.setFromUnitVectors(b,d)).multiply(k.bq[i])}}}
  // ---- a hand comes to its place: the fingers follow the forearm, the blade is turned in the fingers, so that it can lie along the arm, stand up or be held with the point down
  function hand(i,to,pole,bl_,dt,tw=0){const e=SIDE[i],s=e.s;O.arm(i,to,pole);f.copy(P[e.ha]).sub(P[e.fa]).normalize();
    tn.copy(pole).negate().addScaledVector(f,pole.dot(f)).normalize();pn.crossVectors(f,tn);n0.crossVectors(f,bl_);if(n0.dot(pn)<0)n0.negate();n0.addScaledVector(pn,.22).normalize();tt.crossVectors(n0,f).normalize();
    let g=atan2(bl_.dot(f),bl_.dot(tt));if(thv[i]===null)thv[i]=g;const e1=wr(g-thv[i]),lim=dt*34;thv[i]+=cl(e1*(1-exp(-dt*30)),-lim,lim);g=thv[i];let r=wr(g);if(r>PI/2)r-=PI;if(r<-PI/2)r+=PI;const dl=cl(r*.45,-.42,.42),cs=cos(dl),sn=sin(dl);
    a.copy(f).multiplyScalar(cs).addScaledVector(tt,-sn);b.copy(tt).multiplyScalar(cs).addScaledVector(f,sn);look(Q[e.ha],a,b).multiply(e.ha0);place(e.sw);Q[e.sw].copy(Q[e.ha]).multiply(qa.setFromAxisAngle(e.palm,-(g-dl)*s-tw*s))}
  // the blades hang crossed behind her waist while the hands are busy with something else
  const belt=i=>{const e=SIDE[i],k=sm(hs[i]);if(k<=0)return;const s=e.s;a.set(s*.150,.045-.02*i,-.145-.022*i).applyQuaternion(Q[B.hips]).add(P[B.hips]);b.set(-s*.93,-.36,-.02).normalize();qa.setFromUnitVectors(FORE,b).premultiply(Q[B.hips]);P[e.sw].lerp(a,k);P[e.sw].y+=.10*sin(k*PI);Q[e.sw].slerp(qa,k)};
  // where the king has his feet and his palms
  function read(){king.body.updateMatrix();king.hips.updateMatrix();kb.copy(king.body.quaternion);kh.copy(king.hips.quaternion);arms.forEach((A,i)=>{A.hand.position.copy(hp[i]);kp[i].copy(A.palm).applyQuaternion(A.hand.quaternion).add(A.hand.position).applyQuaternion(A.joint.quaternion).add(A.joint.position).applyQuaternion(A.quaternion).add(A.position)});
    legs.forEach((l,i)=>{khip[i].copy(l.position).applyQuaternion(kh).add(king.hips.position);qa.copy(kh).multiply(l.quaternion);kkn[i].copy(l.joint.position).applyQuaternion(qa).add(khip[i]);qa.multiply(l.joint.quaternion);kank[i].copy(l.foot.position).applyQuaternion(qa).add(kkn[i]);kft[i].copy(qa).multiply(l.foot.quaternion)})}
  const E3=new THREE.Euler(0,0,0,'YXZ');
  // out: the place and the direction the hand is asked for, in the measures of the breast
  const tg=[0,1].map(()=>new Float64Array(9)),put=(i,p,k=null)=>{for(let j=0;j<9;j++)tg[i][j]=p[j]},poleOf=(i,x,y,z,o)=>{const s=SIDE[i].s,u=sm((y-.10)/.35),ac=sm((.10-x*s)/.35);o[0]=mix(.75,.85,u);o[1]=mix(-.66,-.05,u)-.25*ac;o[2]=mix(-.45,.55,u)+.25*ac;return o},po=[0,0,0];
  function pose(dt,S,o){T+=dt;read();const cn=S.cine&&S.cine.K||null,hk=!cn&&S.hk||null,bw=(st.bw||0)>.05,vk=S.vk>0||S.aim,W=S.walk||0,A=S.amp||0,run=(st.rn||0)*A,slow=A-run,cw=cos(W),sw_=sin(W),mz=st.mz??1;wakeT+=dt;
    const Mv=!cn&&!hk&&S.slash>0&&S.swing?MOVES[S.swing.n]||null:null,u=Mv?1-S.slash/S.swing.T:0;
    const id=o.wake!==undefined?'wake':cn?'cine':hk?'hands':bw?'bow':vk?'gun':S.down>0?'down':S.sit?'sit':Mv?'swing':S.slash>0&&S.swing?'cine':S.dash>0||st.dash>.25?'dash':S.air?'air':S.swim?'swim':S.slamT>.12?'wind':S.cheer>0&&!S.room?'cheer':A>.14||o.speed>.5?'go':st.alert>0||S.dk>.05||S.duck?'fight':'still',mir=id==='cine'||id==='hands'||id==='bow'||id==='gun'||id==='sit';
    if(id!==mode){// what the body did a moment ago fades into what it does now
      if(mode&&(id!=='swing'||mode==='still'||mode==='wake')){Q.forEach((q,i)=>Qp[i].copy(q));hipP.copy(P[B.hips]);fade=1}mode=id;spun=0}
    if(Mv&&(sw!==S.swing||u<ut-.02)){sw=S.swing;row0=null}ut=u;if(!Mv)sw=null;
    // ---- the trunk
    let yw=0,ln=0,tl=0,cr=0,fw=0,hy=0,hr=0,hx=0,spin=0,hop=0,flip=0,tuck=0,tw=0,sy=0,brt=sin(T*1.5);const e2=k=>1-exp(-dt*k),tgt=(y,l,t,c_,z,k)=>{const e=e2(k);bo[0]+=(y-bo[0])*e;bo[1]+=(l-bo[1])*e;bo[2]+=(t-bo[2])*e;bo[3]+=(c_-bo[3])*e;bo[4]+=(z-bo[4])*e};
    if(Mv){flow(Mv,u,row);if(!row0)row0={b:[...bo],c:cur.map(q=>q.slice())};const k=sm(u/Mv.k[0][0]);for(let j=0;j<5;j++)bo[j]=u<Mv.k[0][0]?mix(row0.b[j],row[j],k):row[j];
      if(Mv.sp){spin=sm((u-Mv.sp[0])/(Mv.sp[1]-Mv.sp[0]))*Mv.sp[2]*2*PI}if(Mv.hop&&!S.swing.hop)hop=max(0,sin(PI*cl((u-Mv.hop[0])/(Mv.hop[1]-Mv.hop[0]))))*Mv.hop[2];if(Mv.fl)flip=sm((u-Mv.fl[0])/(Mv.fl[1]-Mv.fl[0]))*2*PI;if(Mv.tuck)tuck=sm((u-Mv.tuck[0])/.09)*(1-sm((u-Mv.tuck[1]+.07)/.07));if(Mv.tw)tw=sm((u-Mv.tw[0])/(Mv.tw[1]-Mv.tw[0]))*Mv.tw[2]*2*PI}
    else if(id==='go'){const g=st.alert>0&&run<.5?.55:1;tgt((st.lean||0)*.4,.03+.30*run*max(.2,mz)+(g<1?.06:0),-(st.lean||0)*.9,.02+.05*run+(g<1?.05:0),0,9);yw=cw*(.13*slow+.16*run)*mz;hy=-cw*(.20*slow+.22*run)*mz;hr=sw_*(.115*slow+.05*run);hx=sw_*(.034*slow+.012*run);sy=-(1-run)*.016*abs(sw_)*slow}
    else if(id==='dash'){const k=S.dash>0?1:st.dash;tgt(.15,.62*k+.1,0,.14*k,.05,20)}
    else if(id==='air')tgt(0,S.vy<-3?.05:-.10,0,0,0,9);
    else if(id==='swim')tgt(0,.12,0,0,0,6);
    else if(id==='wind'){const k=sm((S.slamT-.1)/.35);tgt(0,-.16*k,0,.10*k,0,12);sy=S.slamT>.5?sin(T*46)*.004:0}
    else if(id==='cheer')tgt(-.10,-.08,.05,0,0,8);
    else if(id==='down')tgt(0,.36,.04,0,0,10);
    else if(id==='fight')tgt(-.62,.10,.02,.07+.012*sin(T*3.4),0,10);
    else if(id==='wake'){const k=o.wake,q=sm(k/.12)*(1-sm((k-.42)/.2)),r=sm((k-.45)/.2)*(1-sm((k-.80)/.2));tgt(0,-.42*q+.16*r,.0,.05*q,0,14);sy=.03*q+.004*sin(T*38)*q}
    else tgt(0,0,0,0,0,8);
    const dk=mir?0:st.dk||0;if(dk>.004){bo[1]+=0;sy-=.10*dk}
    // ---- the hips
    a.set(0,.985,0).applyQuaternion(kh).add(king.hips.position);const H=P[B.hips],dy=(a.y-.985)/KS;if(mir){H.set(a.x/KS*.8,J[B.hips].y-.015+dy*.92,a.z/KS*.95);Q[B.hips].copy(kh);qb.copy(kh).slerp(kb,.5);Q[B.spine].copy(qb);place(B.spine);Q[B.chest].copy(kb);place(B.chest)}
    else{const still=id==='still'||id==='wake';H.set(hx+(id==='go'||still?0:a.x/KS*.4),J[B.hips].y-.018+(Mv&&!S.swing.hop?0:dy*(id==='dash'?.75:.9))-bo[3]*.95+hop+sy+.002*brt,(id==='go'?a.z/KS*.6:id==='dash'?a.z/KS:0)+bo[4]*.55-.10*sin(max(0,bo[1])));
      const L=bo[1],sw2=id==='swing'||id==='fight';qe(Q[B.hips],.04+L*.38,hy+bo[0]*(sw2?.45:.35)+spin,hr+bo[2]*.3);qe(qb,L*.34-.05,(yw-hy)*.45+bo[0]*.25,-hr*.95+bo[2]*.3);Q[B.spine].copy(Q[B.hips]).multiply(qb);place(B.spine);qe(qb,L*.34-.03+.010*brt*(1-A),(yw-hy)*.55+bo[0]*(sw2?.30:.40),-hr*.35+bo[2]*.4);Q[B.chest].copy(Q[B.spine]).multiply(qb);place(B.chest)}
    // ---- the feet: the king's own steps, only closer to one line; in a turn they turn with her
    const wS=Mv&&Mv.sp?sm((u-Mv.sp[0]+.04)/.08)*(1-sm((u-Mv.sp[1]-.04)/.12)):0,ft=[];let low=9;
    SIDE.forEach((e,i)=>{const s=e.s,k=kank[i],q=ft[i]=ft[i]||{p:V(),q:QT(),pl:V(),g:1};const narrow=id==='go'?.092*slow*(1-.8*abs(st.mx||0))+.065*run:id==='still'?.035:.02;q.p.set(k.x/KS-s*narrow,(k.y-.098)/KS*.95+J[e.ft].y,k.z/KS*(id==='go'?.90:1));q.q.copy(kft[i]);q.g=q.p.y<.16&&!(S.air||S.swim)?1:0;
      q.pl.copy(kkn[i]).sub(khip[i]);d.copy(kank[i]).sub(khip[i]);q.pl.addScaledVector(d,-q.pl.dot(d)/d.lengthSq());if(q.pl.lengthSq()<1e-4)q.pl.set(0,0,1);q.pl.normalize();if(!S.down&&!S.sit&&!S.air&&!S.swim&&id!=='dash')q.pl.lerp(FORE,.35).normalize();if(id==='go'||id==='fight')q.pl.x-=s*.10;
      if(hop>0||S.swing&&S.swing.hop&&Mv){const up=hop||max(0,dy)*.9;if(tuck<1)q.p.y+=up*(hop?1:0)}
      if(wS>0){qa.setFromAxisAngle(UP,spin);a.set(s*.115,J[e.ft].y+hop,i?-.06:.08).applyQuaternion(qa);q.p.lerp(a,wS);E3.set(.35*wS,spin+s*.22,0);q.q.slerp(qb.setFromEuler(E3),wS);q.p.y+=.05*wS;a.set(s*.12,0,1).applyQuaternion(qa);q.pl.lerp(a,wS).normalize()}
      if(tuck>0){a.set(s*.085,-.40-.10*i,.20-.22*i).applyQuaternion(Q[B.hips]).add(H);q.p.lerp(a,tuck);qe(qb,.75,0,0).premultiply(Q[B.hips]);q.q.slerp(qb,tuck);a.set(s*.25,.2,1).applyQuaternion(Q[B.hips]);q.pl.lerp(a,tuck).normalize();q.g*=1-tuck}
      if(Mv&&Mv.legs)for(const [j,K] of Mv.legs)if(j===i){track(K,u,lg);const k=lg[0];if(k>.001){qa.setFromAxisAngle(UP,spin);a.set(lg[1],lg[2]+hop+J[e.ft].y*.5,lg[3]).applyQuaternion(qa);q.p.lerp(a,k);E3.set(lg[2]>.9?-.95:.55,spin,0);q.q.slerp(qb.setFromEuler(E3),k);a.set(s*.35,.35,.8).applyQuaternion(qa);q.pl.lerp(a,k).normalize();q.g*=1-k}}});
    // the hips come down as far as the legs need
    let nd=0;SIDE.forEach((e,i)=>{const q=ft[i];if(q.g<.5)return;a.copy(OFF[e.th]).applyQuaternion(Q[B.hips]).add(H);const R=LEG*.990,x=a.x-q.p.x,z=a.z-q.p.z,rr=max(.03,R*R-x*x-z*z);nd=max(nd,a.y-(q.p.y+sqrt(rr)))});need+=(nd-need)*e2(nd>need?42:14);if(S.air||S.swim||hop>0)need*=exp(-dt*20);const dn=max(nd*.92,need);if(dn>0){H.y-=dn;P[B.spine].y-=dn;P[B.chest].y-=dn}
    SIDE.forEach((e,i)=>{const q=ft[i];place(e.th);O.leg(i,q.p,q.pl);Q[e.ft].copy(q.q);a.set(0,0,1).applyQuaternion(q.q);qa.setFromAxisAngle(AX,-cl(-a.y*(q.g?1.0:.2),0,.8));Q[e.toe].copy(q.q).multiply(qa);place(e.toe)});
    // ---- the hands
    C.copy(SH).applyQuaternion(Q[B.chest]).add(P[B.chest]);const cq=Q[B.chest];let kh_=0,hL=0,hR=0,fast=0,twL=0;
    const sway=(q,k,i)=>{const s=i?1:-1;q[2]+=s*cw*(.17*slow+.05*run)*mz*k;q[1]+=.03*slow*k*max(0,s*cw*mz)},P9=(i,p)=>put(i,p);
    if(mir){// the armour's own hands, on the shorter arms
      for(let i=0;i<2;i++){const s=SIDE[i].s;a.copy(kp[i]).sub(KSH).multiplyScalar(BS/KS).add(SH);const t=tg[i];t[0]=s*a.x;t[1]=a.y;t[2]=a.z;poleOf(i,a.x,a.y-.19,a.z,po);t[6]=po[0];t[7]=po[1];t[8]=po[2];t[3]=0;t[4]=.8;t[5]=.6}
      const sd=a.set(0,1,0).applyQuaternion(king.sword.quaternion);
      if(id==='cine'){tg[1][3]=-sd.x;tg[1][4]=sd.y;tg[1][5]=sd.z;const l=cn?cn.lw||0:0;hL=l>.08?1:0;if(cn&&cn.gun){hR=1;hL=1}else if(!hL){// the second blade goes beside the first one
          tg[0][0]=-tg[1][0]+.13;tg[0][1]=tg[1][1]-.02;tg[0][2]=tg[1][2]-.03;tg[0][3]=sd.x-.10;tg[0][4]=sd.y;tg[0][5]=sd.z;const z=max(0,hypot(tg[0][0]-.158,tg[0][1]-.19,tg[0][2])-.48);if(z>0){tg[0][2]-=z}}else for(let j=0;j<3;j++)0}
      else{hL=hR=1;if(id==='gun'){// the other hand goes under the barrel
          const k=sm((S.vk-.5)/.4),g2=king.back;a.set(0,.42,.05).applyQuaternion(g2.quaternion).add(g2.position).sub(KSH).multiplyScalar(BS/KS).add(SH);const t=tg[0];t[0]=mix(.30,a.x,k);t[1]=mix(-.20,a.y,k);t[2]=mix(.12,a.z,k);if(S.vk<.12&&!S.aim)hL=hR=0}}
      kh_=30;if(id==='cine')kh_=48}
    else if(Mv){kh_=0;const k0=sm(u/Mv.k[0][0]),inv=qi.copy(cq).invert();qa.setFromAxisAngle(UP,spin);for(let i=0;i<2;i++){const s=SIDE[i].s,r=i?6:12;a.set(row[r],row[r+1],row[r+2]).applyQuaternion(qa);
        // what is asked for must be within the arm
        b.copy(SH);a.add(C).sub(P[B.chest]).applyQuaternion(inv);d.set(row[r+3],row[r+4],row[r+5]).applyQuaternion(qa).applyQuaternion(inv);poleOf(i,a.x,a.y-.19,a.z,po);const t=[s*a.x,a.y,a.z,s*d.x,d.y,d.z,...po],c0=row0.c[i];for(let j=0;j<9;j++){const v=u<Mv.k[0][0]?mix(c0[j],t[j],k0):t[j];cur[i][j]+=(v-cur[i][j])*(1-exp(-dt*70));vel[i][j]=0}}fast=1}
    else if(id==='go'){const k=sm(run*1.4),al=st.alert>0?1-k:0;for(let i=0;i<2;i++)for(let j=0;j<9;j++)tg[i][j]=mix(mix(P_.walk[i][j],P_.fight[i][j],al*.8),P_.run[i][j],k);sway(tg[0],1-al*.7,0);sway(tg[1],1-al*.7,1);kh_=16}
    else if(id==='swim'){const q=.5-.5*cos(T*(2.2+o.speed*.7));for(let i=0;i<2;i++){put(i,P_.air[i]);tg[i][0]=mix(.09,.46,q);tg[i][1]=.10;tg[i][2]=mix(.42,.0,q);tg[i][3]=.4;tg[i][4]=0;tg[i][5]=.9}kh_=14}
    else if(id==='air'){const q=S.vy<-3?P_.fall:P_.air;put(0,q[0]);put(1,q[1]);tg[0][1]+=.02*sin(T*9);kh_=12}
    else if(id==='wake'){const k=sm((o.wake-.42)/.2);for(let i=0;i<2;i++)for(let j=0;j<9;j++)tg[i][j]=mix(P_.wake[i][j],P_.fight[i][j],k);tw=2*PI*2*sm((o.wake-.50)/.42);twL=tw;kh_=11}
    else{const q=P_[{dash:'dash',wind:'wind',cheer:'cheer',down:'wound',fight:'fight'}[id]||'walk'];put(0,q[0]);put(1,q[1]);if(id==='fight'){tg[0][1]+=.012*sin(T*3.4);tg[1][1]+=.012*sin(T*3.4+.8)}kh_={dash:26,wind:14,cheer:11,down:9}[id]||13}
    if(S.bareH||king.shk>.5&&!mir)hL=hR=1;if(S.shT>0)hL=hR=0;for(const [i,v] of[[0,hL],[1,hR]])hs[i]+=cl(v-hs[i],-dt*6,dt*6);
    // a throw: the left arm goes back and lets go
    if(S.throwT>0&&!Mv&&!mir){const k=1-S.throwT/.3,q=tg[0],z=sm(k/.35),g=sm((k-.35)/.35);q[0]=mix(.26,-.05,g);q[1]=mix(.34*z,.16,g);q[2]=mix(-.10*z,.50,g);q[3]=0;q[4]=mix(.3,-.05,g);q[5]=mix(-.95,1,g);q[6]=.8;q[7]=-.2;q[8]=.2;kh_=44;bo[0]+=((g>0?-.75:.55)-bo[0])*e2(22)}
    if(!fast){const om=kh_;for(let i=0;i<2;i++)for(let j=0;j<9;j++){// a spring that never swings over
        const x=cur[i][j]-tg[i][j],v=vel[i][j],e=exp(-om*dt),q=(v+om*x)*dt;vel[i][j]=(v-om*q)*e;cur[i][j]=tg[i][j]+(x+q)*e}}
    SIDE.forEach((e,i)=>{const s=e.s,t=cur[i],up=cl((t[1]-.14)/.45,-.12,1),fo=cl((t[2]-.08)/.42,-.7,1);bend(e.cla,0,-s*(.03+.24*fo),s*(.34*up+.03));place(e.ua);w.set(s*t[0],t[1],t[2]).applyQuaternion(cq).add(P[B.chest]);el.set(s*t[6],t[7],t[8]).applyQuaternion(cq);c.set(s*t[3],t[4],t[5]).applyQuaternion(cq).normalize();hand(i,w,el,c,dt,i?tw:twL);O.pads(i);belt(i)});
    // ---- the head keeps to its aim while the breast turns under it
    const ey=E3.setFromQuaternion(cq,'YXZ'),cy=ey.y,cx=ey.x;let hyw=0,hpt=.02,hrl=0;if(mir){qb.copy(king.head.quaternion);Q[B.neck].copy(cq).multiply(qa.identity().slerp(qb,.45));place(B.neck);Q[B.head].copy(cq).multiply(qb);place(B.head)}
    else{looked+=((o.look==null||id==='down'?0:cl(o.look,-1.2,1.2))-looked)*e2(6);const inSpin=Mv&&(spin>0&&spin<2*PI-.01);hyw=inSpin?cy+.25:id==='go'?(st.yr||0)*.05+looked*.6:looked;if(id==='wake'){const q=sm(o.wake/.12)*(1-sm((o.wake-.42)/.2));hpt=-.55*q+.10*sm((o.wake-.5)/.2)*(1-sm((o.wake-.8)/.2))}if(id==='down')hpt=.30;if(id==='air')hpt=S.vy<-3?.25:-.05;if(id==='flick')0;
      const dY=cl(wr(hyw-cy),-1.25,1.25),dX=cl(hpt-cx,-.75,.6);qe(qb,dX*.45+.03,dY*.42,hr*.25);Q[B.neck].copy(cq).multiply(qb);place(B.neck);qe(qb,dX*.55,dY*.58,-bo[2]*.4+(id==='still'?0:.03));Q[B.head].copy(Q[B.neck]).multiply(qb);place(B.head)}
    bend(B.jaw,(Mv&&u>.25&&u<.7||id==='wake'&&o.wake<.4||id==='down')?.13:.0,0,0);blink-=dt;if(blink<0){blink=2+random()*3.5;bl=.18}bl=max(0,bl-dt);const shut=bl>0?sm(1-abs(bl-.09)/.09):0;for(const e of SIDE){bend(e.ey,0,0,0);bend(e.lid,mix(id==='still'||id==='go'?.10:.15,.74,id==='wake'&&o.wake<.35?.5:shut),0,0)}
    // the somersault turns everything round the middle of the body
    if(flip>0&&flip<2*PI-.001){a.copy(H);a.y+=.12;qa.setFromAxisAngle(AX,flip);for(let i=0;i<NB;i++){P[i].sub(a).applyQuaternion(qa).add(a);Q[i].premultiply(qa)}}
    // ---- nobody near and nothing to do: she stands as she stood by the throne
    const wI=id==='still'&&!(S.throwT>0)?1:0;idle+=cl(wI-idle,-dt*(S.throwT>0||id==='swing'||id==='cine'?18:7),dt*1.5);if(idle>.001){for(let i=0;i<NB;i++)Qs[i].copy(Q[i]);hipS.copy(H);const lk=o.look==null?null:[cl(o.look,-1.2,1.2),0];stand.mind(dt,{own:true,far:99});for(let r=dt;r>1e-5;r-=1/60)stand.pose(min(r,1/60),{own:true,nohair:true,look:lk});const k=sm(idle);
      // the ground under the feet is the king's: on a slope hers are lifted to it
      for(let i=0;i<NB;i++)Q[i].slerp(Qs[i],1-k);H.lerp(hipS,1-k);for(let i=1;i<NB;i++)place(i);for(const e of SIDE)thv[SIDE.indexOf(e)]=null;for(let i=0;i<2;i++){const e=SIDE[i],s=e.s;qi.copy(Q[B.chest]).invert();a.copy(P[e.ha]).sub(P[B.chest]).applyQuaternion(qi);if(k>.6){cur[i][0]=s*a.x;cur[i][1]=a.y;cur[i][2]=a.z;b.set(0,0,1).applyQuaternion(Q[e.sw]).applyQuaternion(qi);cur[i][3]=s*b.x;cur[i][4]=b.y;cur[i][5]=b.z}}
      SIDE.forEach((e,i)=>{const h=(st.ft&&st.ft[i]?st.ft[i].h:0)/KS*k;if(abs(h)>.002){v_.copy(P[e.ft]);v_.y+=h;a.set(e.s*.2,0,1);qb.copy(Q[e.ft]);O.leg(i,v_,a);Q[e.ft].copy(qb);place(e.toe)}})}
    if(fade>0){fade=max(0,fade-dt/(id==='swing'?.10:id==='still'?.35:.17));const k=sm(fade);if(k>0){for(let i=0;i<NB;i++)Q[i].slerp(Qp[i],k);H.lerp(hipP,k);for(let i=1;i<NB;i++)place(i)}}
    return id}
  const v_=V(),gqt=QT();
  // ---- the unseen armour takes her measures: what hangs on it (the gun on the back, the bow, the hilt, the palms, the head) comes to her body
  function back(id,dt,S){const cn=S.cine&&S.cine.K,cq=Q[B.chest];king.body.scale.setScalar(BS);king.body.quaternion.copy(cq);C.copy(SH).applyQuaternion(cq).add(P[B.chest]).multiplyScalar(KS);king.body.position.copy(C).sub(a.copy(KSH).multiplyScalar(BS).applyQuaternion(cq));
    qi.copy(cq).invert();const inv=(v,o)=>o.copy(v).multiplyScalar(KS).sub(king.body.position).applyQuaternion(qi).multiplyScalar(1/BS);
    SIDE.forEach((e,i)=>{const A_=arms[i];a.set(0,-PALM,0);v_.copy(P[e.sw]);if(hs[i]>.01){v_.copy(OFF[e.sw]).applyQuaternion(Q[e.ha]).add(P[e.ha])}inv(v_,b);A_.quaternion.identity();A_.joint.quaternion.identity();b.sub(A_.position).sub(A_.joint.position);A_.hand.quaternion.copy(qi).multiply(Q[e.ha]);c.copy(A_.palm).applyQuaternion(A_.hand.quaternion);A_.hand.position.copy(b).sub(c)});
    const e=SIDE[1],s=king.sword;if(!(S.hk||S.vk>0)){b.set(0,0,1).applyQuaternion(Q[e.sw]).applyQuaternion(qi).normalize();if(cn&&cn.gun)s.quaternion.copy(s.quaternion);else s.quaternion.premultiply(qa.setFromUnitVectors(a.set(0,1,0).applyQuaternion(s.quaternion),b));v_.copy(OFF[e.sw]).applyQuaternion(Q[e.ha]).add(P[e.ha]);inv(v_,s.position)}s.scale.setScalar(cn&&cn.gun?.92/BS:.88/BS);
    const g=king.back;g.scale.setScalar(.86/BS);const k=1-sm(((S.vk||0)-.42)/.5);g.position.z+=.015*k;g.position.y-=.05*k;king.belt.visible=false;king.bow.g.scale.multiplyScalar(.86/BS)}
  const hide=[];function veil(v){for(const o of[king.mesh,king.fingers,king.cape,king.hips,king.head,king.links&&king.links.mesh])if(o){if(v){if(o.visible)hide.push(o);o.visible=false}}if(!v){for(const o of hide)o.visible=true;hide.length=0}}
  const unveil=()=>{veil(false);king.mesh.visible=king.fingers.visible=king.cape.visible=king.hips.visible=king.head.visible=true;arms.forEach((A,i)=>{A.hand.position.copy(hp[i]);A.hand.quaternion.identity()});king.body.scale.setScalar(1);king.sword.scale.setScalar(1);king.back.scale.setScalar(1);king.bow.g.scale.setScalar(1);if(king.slung)king.belt.visible=true;king.resetCloth&&king.resetCloth()};
  function trails(dt,S){const cn=S.cine&&S.cine.K,Q0=S.slash>0&&S.swing,u=Q0?1-S.slash/Q0.T:0,on_=!cn&&Q0&&MOVES[Q0.n]&&Q0.n!=='flick'?u>max(.03,Q0.hit-.24)&&u<Q0.hit+(Q0.h2?.40:.20):false,hot=S.fin||Q0&&Q0.n==='slam'?1:0;O.g.updateWorldMatrix(true,false);
    O.g.getWorldQuaternion(gqt);rib.forEach((r,i)=>{const e=SIDE[i],path=r.path,dk=hot?4.6:5.8;v_.copy(P[e.sw]).applyMatrix4(O.g.matrixWorld);O.g.getWorldQuaternion(qa).multiply(Q[e.sw]);for(const q of path)q[2]-=dt*dk;if(on_&&r.lp&&(Q0.n!=='thrust'||a.copy(v_).sub(r.lp).applyQuaternion(qc.copy(gqt).invert()).z>.012&&a.set(0,0,1).applyQuaternion(qa).applyQuaternion(qc).z>.93)){r.n=min(1,(r.n||0)+(path.length?dt*14:0));const n=path.length?6:1;for(let j=1;j<=n;j++){const k=j/n;a.copy(r.lp).lerp(v_,k);qb.copy(r.lq).slerp(qa,k);path.unshift([V(0,0,.30).applyQuaternion(qb).add(a),V(0,0,(BLADE+(hot?.62:.40))*1.12).applyQuaternion(qb).add(a),(1-dt*dk*(1-k))*(.05+.95*r.n)]);if(path.length>TN)path.pop()}}r.lp=(r.lp||V()).copy(v_);r.lq=(r.lq||QT()).copy(qa);while(path.length&&path[path.length-1][2]<=0)path.pop();if(!path.length)r.n=0;r.m.visible=path.length>1;if(!r.m.visible)return;
      for(let j=0;j<TN;j++){const q=path[min(j,path.length-1)],k=j<path.length?q[2]*q[2]:0,w_=k*k*k,g=k*(hot?.62:.36);for(let l=0;l<3;l++){const x=l===2?1:l===1?.62+.18*(1-q[2]):.10+.6*(1-q[2]);const o=(j*3+l)*3;r.p[o]=mix(q[0].x,q[1].x,x);r.p[o+1]=mix(q[0].y,q[1].y,x);r.p[o+2]=mix(q[0].z,q[1].z,x);const C3=l===2?[.25*g,.05*g,.01*g]:l===1?[.95*g+.26*w_,.34*g+.20*w_,.10*g+.13*w_]:[0,0,0];r.c[o]=C3[0];r.c[o+1]=C3[1];r.c[o+2]=C3[2]}}r.g.attributes.position.needsUpdate=r.g.attributes.color.needsUpdate=true});
    const gw=cn&&!cn.gun?1:hot&&on_?.8:0;ghostA+=(gw-ghostA)*(1-exp(-dt*12));ghost.visible=ghostA>.02;ghost.material.uniforms.a.value=ghostA;ghost.material.uniforms.t.value=T;if(ghost.visible)king.sword.visible=true}
  const A={O,stand,MOVES,get on(){return on},get mode(){return mode},get ready(){return O.ready},hs,cur,
    set(v,from){if(v===on)return;on=v;O.off=!v;if(v){mode='';idle=0;fade=0;ls=null;hs[0]=hs[1]=0;if(from){Q.forEach((q,i)=>Qp[i].copy(from.Q[i]));hipP.copy(from.P[B.hips]);for(let i=0;i<NB;i++){Q[i].copy(from.Q[i]);P[i].copy(from.P[i])}fade=1;mode='wake'}}else{unveil();for(const r of rib){r.path.length=0;r.m.visible=false}ghost.visible=false}},
    // before the king's own rig moves: it must find its own measures
    pre(){if(!on)return;king.body.scale.setScalar(1);king.sword.scale.setScalar(1);king.bow.g.scale.setScalar(1);arms.forEach((q,i)=>q.hand.position.copy(hp[i]))},
    // after it: o.speed, o.look (or null), o.wake (0..1 while the smoke takes her)
    step(dt,S,o){if(!on)return;veil(true);far_=O.lod();dt=min(dt,.05);const id=pose(dt,S,o);cloth(dt);back(id,dt,S);O.write(sin(T*1.5));trails(dt,S);if(O.eye)0},
    free(){A.set(false);king.g.remove(O.g);for(const r of rib)scene.remove(r.m)}};
  return A}

// ===== the smoke itself: a long clear worm that leaves the helm, winds through the air, goes round the body once and enters the breast
const WN=54,WR=9,wormStuff=o=>new THREE.ShaderMaterial({uniforms:{t:{value:0},a:{value:0},c0:{value:new THREE.Color(o.c0)},c1:{value:new THREE.Color(o.c1)},k:{value:o.k}},transparent:true,depthWrite:false,side:THREE.FrontSide,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,
  vertexShader:'attribute vec2 q;varying vec2 u;varying float r;void main(){u=q;vec4 e=modelViewMatrix*vec4(position,1.);r=abs(dot(normalize(normalMatrix*normal),normalize(-e.xyz)));gl_Position=projectionMatrix*e;}',
  fragmentShader:'uniform float t,a,k;uniform vec3 c0,c1;varying vec2 u;varying float r;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float w=9.;return mix(mix(h(vec2(mod(i.x,w),i.y)),h(vec2(mod(i.x+1.,w),i.y)),f.x),mix(h(vec2(mod(i.x,w),i.y+1.)),h(vec2(mod(i.x+1.,w),i.y+1.)),f.x),f.y);}void main(){vec2 p=vec2(u.x*9.,u.y*13.-t*2.6);float s=n(p+vec2(0.,n(p*1.0+vec2(0.,t))*1.6))*.62+n(vec2(p.x,p.y*2.6-t*3.))*.38;float e=smoothstep(0.,.55,r),b=smoothstep(0.,.10,u.y)*smoothstep(1.,.55,u.y);float d=e*b*smoothstep(.02,.72,s+.22*r)*a*k;gl_FragColor=vec4(mix(c0,c1,smoothstep(.45,.95,s*r+.25*(1.-u.y))),d);}'});
function makeWorm(){const g=new THREE.BufferGeometry(),n=WN*(WR+1),ps=new Float32Array(n*3),ns=new Float32Array(n*3),q=new Float32Array(n*2),ix=[];for(let i=0;i<WN;i++)for(let j=0;j<=WR;j++){const v=i*(WR+1)+j;q[v*2]=j/WR;q[v*2+1]=i/(WN-1);if(i<WN-1&&j<WR)ix.push(v,v+WR+1,v+1,v+1,v+WR+1,v+WR+2)}g.setAttribute('position',new THREE.BufferAttribute(ps,3));g.setAttribute('normal',new THREE.BufferAttribute(ns,3));g.setAttribute('q',new THREE.BufferAttribute(q,2));g.setIndex(ix);
  const g2=g.clone(),M1=wormStuff({c0:0x3a3032,c1:0xc9b8ae,k:.80}),M2=wormStuff({c0:0x4a0d02,c1:0xff7a2c,k:.75,add:true}),m1=new THREE.Mesh(g,M1),m2=new THREE.Mesh(g2,M2);for(const m of[m1,m2]){m.frustumCulled=false;m.visible=false;scene.add(m)}m1.renderOrder=6;m2.renderOrder=7;
  const p=V(),d=V(),nn=V(),bb=V(),o=V();
  return{on:v=>{m1.visible=m2.visible=v},
    // path: a curve, h: the head on it 0..1 (may go past the end), l: how much of it the body takes
    draw(path,h,l,t,a){for(const M of[M1,M2]){M.uniforms.t.value=t;M.uniforms.a.value=a}nn.set(0,1,0);for(let i=0;i<WN;i++){const u=i/(WN-1),s=cl(h-u*l),end=h-u*l>1||h-u*l<0;path.getPointAt(s,p);path.getTangentAt(s,d);nn.addScaledVector(d,-nn.dot(d));if(nn.lengthSq()<1e-4)nn.set(1,0,0).addScaledVector(d,-d.x);nn.normalize();bb.crossVectors(d,nn);
        // it swells and thins as it swims, and sways across its way
        const sw_=sin(u*15+t*7)*.055*u,cw=cos(u*11+t*5.3)*.055*u;p.addScaledVector(nn,sw_).addScaledVector(bb,cw);const r=end?0:.25*sqrt(sin(PI*min(1,.04+u*.96)**.55))*(1+.28*sin(u*19-t*8))*(1-.55*u);
        for(let j=0;j<=WR;j++){const f=j/WR*2*PI;o.copy(nn).multiplyScalar(cos(f)).addScaledVector(bb,sin(f));const v=(i*(WR+1)+j)*3;for(const [G_,k] of[[g,1],[g2,.42]]){const P=G_.attributes.position.array,N=G_.attributes.normal.array;P[v]=p.x+o.x*r*k;P[v+1]=p.y+o.y*r*k;P[v+2]=p.z+o.z*r*k;N[v]=o.x;N[v+1]=o.y;N[v+2]=o.z}}}for(const G_ of[g,g2])G_.attributes.position.needsUpdate=G_.attributes.normal.needsUpdate=true;return path.getPointAt(cl(h),p)}}}

// ---- who is who: S.she is the only thing that is kept; everything else is put in order from it every frame
// X: S, hero, king, rig, room, buildKing, makeKing, off() (she can not be shown now), sfx, beep, foley, puff(p,color,size,alpha,add,life,grow,speed), burst, shown()
const POST=[LADY_X(),1.3,LADY_Z(),-.16],SEAT=[0,1.02,-12.98],STEP=[0,1.3,-11.5];function LADY_X(){return 2.2}function LADY_Z(){return -12.35}
const EYE=[[-1.9,-8.9],[-.4,-7.3],[1.6,-7.2],[4.4,-9.0]];
export const IN_T=4.5,OUT_T=3.0;
export function makePossess(X){const {S,hero,king,rig,room}=X;let SHE=null,husk=null,worm=null,path=null,P0=null,w=0,wake=undefined,camW=0,T=0,film=0;const cp=V(),cl_=V(),cq=QT(),c0=QT(),a=V(),b=V(),m4=new THREE.Matrix4();
  const she=()=>SHE=SHE||makeShade({king,rig,own:true,far:()=>X.far()}),W=(x,y,z,o=V())=>o.set(x,y,z).add(room.g.position);
  // ---- the empty armour
  function mkHusk(){if(husk)return husk;const g=new THREE.Group();g.scale.setScalar(1.2);const k=X.buildKing();g.add(k.g);const r=X.makeKing(k);k.eyes.set(0,0);k.back.visible=false;room.g.add(g);husk={g,k,r,walk:0,mode:'stand',f:{amp:0,walk:0,slash:0,dash:0,dashAll:.4,swing:null,vk:0,down:0,sit:false,sitPose:1,nuke:null,room:true,cheer:0,slamT:0,throwT:0,rune:[0,0,0],sword:0}};g.visible=false;return husk}
  function huskAt(x,y,z,ry,sit){const h=mkHusk();h.g.position.set(x,y,z);h.g.rotation.y=ry;h.f.sit=!!sit;h.mode=sit?'sit':'stand';h.k.resetCloth&&h.k.resetCloth()}
  function huskStep(dt){const h=husk;if(!h||!h.g.visible&&!h.pre)return;const p=h.g.position,go=(x,z,v)=>{const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);if(d<.05)return true;const s=min(d,v*dt);p.x+=dx/d*s;p.z+=dz/d*s;h.sp=v;h.g.rotation.y+=wr(atan2(dx,dz)-h.g.rotation.y)*min(1,dt*7);return false};h.sp=0;
    if(h.mode==='walk'){// round her, up the steps, to the seat
      const q=h.way[0];if(go(q[0],q[1],2.1)){h.way.shift();if(!h.way.length)h.mode='turn'}p.y+=(room.floorY(p.x,p.z)-p.y)*min(1,dt*12)}
    else if(h.mode==='turn'){const e=wr(-h.g.rotation.y);h.g.rotation.y+=e*min(1,dt*6);if(abs(e)<.08){h.mode='down';h.u=0;h.from=p.clone();h.f.sit=true;X.beep(62,.8,'sine',.14,.7)}}
    else if(h.mode==='down'){h.u=min(1,h.u+dt/1.0);const k=sm(h.u);p.set(mix(h.from.x,SEAT[0],k),mix(h.from.y,SEAT[1],k),mix(h.from.z,SEAT[2],k));h.g.rotation.y*=1-k;if(h.u>=1)h.mode='sit'}
    if(!h.g.visible&&!h.pre)return;h.r.update({look:null,dt,speed:h.sp,yaw:h.g.rotation.y,S:h.f,time:T});if(h.mode==='sit'||h.mode==='stand'){h.k.head.rotation.x+=h.mode==='sit'?.30:.22}h.g.updateMatrixWorld();h.k.wave(T,0,dt,p.y);h.r.trail(dt,false,0);if(random()<dt*2.2&&h.g.visible){h.k.head.getWorldPosition(a);a.y+=.1;X.puff(a,0x2a2224,.16,.30,false,1.3,.5,V((random()-.5)*.1,.22,0))}}
  // ---- a way for the smoke: from the eyes of the helm in a bow over the floor, once round the body, into the breast
  function wormWay(from,to,round){const q=[from.clone()],d=V().copy(to).sub(from),s=V(d.z,0,-d.x).normalize();d.y=0;const L=d.length();d.normalize();q.push(from.clone().addScaledVector(d,.16).add(a.set(0,.30,0)));q.push(from.clone().lerp(to,.30).addScaledVector(s,.62).add(a.set(0,.28,0)));q.push(from.clone().lerp(to,.58).addScaledVector(s,-.50).add(a.set(0,-.38,0)));
    const a0=atan2(from.x-to.x,from.z-to.z);if(round)for(let i=0;i<=5;i++){const f=a0+.5+i*1.12,r=.62-.05*i;q.push(V(to.x+sin(f)*r,to.y-.62+i*.17,to.z+cos(f)*r))}q.push(V(to.x+sin(hero.rotation.y)*.34,to.y+.05,to.z+cos(hero.rotation.y)*.34));q.push(to.clone());return new THREE.CatmullRomCurve3(q,false,'centripetal')}
  const seep=(k,rate,dt,G)=>{if(random()>rate*dt)return;k.body.updateWorldMatrix(true,false);const f=random()*6.28,y=.95+random()*.85;a.set(sin(f)*.24,y,cos(f)*.20);k.body.localToWorld(a);X.puff(a,random()<.3?0x5c4a44:0x2c2426,.14+random()*.16,.34,false,.9,.9,V(sin(f)*.35,.30+random()*.3,cos(f)*.35))};
  const chestOf=(O,o)=>{O.g.updateWorldMatrix(true,false);return o.copy(O.P[B.chest]).add(a.set(0,.08,.03)).applyMatrix4(O.g.matrixWorld)};
  const A={get she(){return SHE},get husk(){return husk},get poss(){return S.poss},POST,
    near:()=>!!X.canPlay()&&!S.she&&!S.poss&&room.lady.ready&&!room.lady.off&&hypot(hero.position.x-POST[0],hero.position.z-POST[2])<2.9,
    begin(){if(!A.near())return false;S.sit=false;S.slash=S.slamT=S.dash=S.throwT=0;S.poss={d:1,t:0};S.pace=0;const L=room.lady;L.do('calm',6);const h=mkHusk();h.pre=true;h.g.visible=false;huskAt(hero.position.x,hero.position.y,hero.position.z,hero.rotation.y,false);h.f.walk=S.walk;worm=worm||makeWorm();P0=null;X.sfx('sword',.25,.5,.05);X.beep(48,1.4,'sine',.18,.6);return true},
    end(){if(!S.she||S.poss||!X.canPlay())return false;S.sit=false;S.slash=S.slamT=S.dash=S.throwT=0;S.poss={d:-1,t:0,go:true};worm=worm||makeWorm();P0=null;return true},
    // everything back as if nothing had happened
    reset(){S.poss=null;S.she=0;if(worm)worm.on(false);if(SHE)SHE.set(false);if(husk){husk.g.visible=husk.pre=false}if(room.lady)room.lady.off=false;king.eyes.set(1,X.eyes());camW=0;wake=undefined},
    // the hall while the smoke is on its way: true when it holds the hero
    step(dt){T+=dt;const p=S.poss;if(!p)return false;p.t+=dt;const h=hero.position,L=room.lady;
      if(p.d>0){const t=p.t,e=min(1,dt*7);if(t<2.95)hero.rotation.y+=wr(atan2(POST[0]-h.x,POST[2]-h.z)-hero.rotation.y)*e;if(husk&&husk.pre){husk.g.position.copy(h);husk.g.rotation.y=hero.rotation.y}
        if(t<.9)seep(king,34,dt);if(t>.55&&!p.dark){p.dark=true;king.eyes.set(0,0);X.sfx('dragon',.12,1.9,.1)}
        if(t>.75){if(!P0){king.head.getWorldPosition(a);a.y+=.04;const from=a.clone().add(b.set(sin(hero.rotation.y)*.16,0,cos(hero.rotation.y)*.16)),yy=hero.rotation.y;hero.rotation.y=POST[3];P0=chestOf(L.O,V());path=wormWay(from,P0,true);hero.rotation.y=yy;worm.on(true);X.wind(1.6)}
          const k=(t-.75)/2.35,hd=k*1.0;const q=worm.draw(path,min(1.5,hd<1?hd**1.35:1+(hd-1)*1.35),.46,T,sm(k*5)*(1-sm((k-1.05)/.4)));if(k<1&&random()<dt*30)X.puff(q.clone(),random()<.35?0xff7a34:0x3a2e2c,.10+random()*.14,.4,random()<.35,.7,.6,V((random()-.5)*.3,.12,(random()-.5)*.3));if(k>1.45)worm.on(false)}
        if(t>1.9&&t<2.95)L.do('calm',3);
        if(t>=2.95&&!p.in){p.in=true;S.camYaw=PI;S.camPitch=.10;// the armour is empty, he looks with her eyes
          const g=mkHusk();g.pre=false;g.g.visible=true;g.mode='stand';g.late=.55;h.set(...POST);h.add(a.set(0,0,0));hero.rotation.y=POST[3];S.she=1;L.off=true;const M=she();M.set(true,L.O);king.resetCloth&&king.resetCloth();S.walk=S.amp=0;X.flash(chestOf(L.O,V()),14,0xff6a30);X.sfx('dragon',.22,1.5,.1);X.sfx('rune',.3,.7,.1);X.shake(.16)}
        if(p.in){const u=(t-2.95)/(IN_T-2.95+.55);wake=cl(u);if(u<.35)seep(king,26,dt);if(u>.42&&!p.ring){p.ring=true;X.sfx('sword',.4,1.35,.05)}if(u>.62&&!p.ring2){p.ring2=true;X.sfx('sword',.35,1.6,.05)}
          if(husk&&husk.late>0&&(husk.late-=dt)<=0){husk.mode='walk';const q=husk.g.position;husk.way=(q.z>-10.6||q.x>1.1)?[[min(q.x,.9),-10.9],[STEP[0],STEP[2]]]:[[STEP[0],STEP[2]]]}
          if(u>=1){S.poss=null;wake=undefined;X.done(1)}}}
      else{if(p.go){// she goes back to her place by herself
          const dx=POST[0]-h.x,dz=POST[2]-h.z,d=hypot(dx,dz);if(d>.05){const s=min(d,(d>1?2.3:1.5)*dt);h.x+=dx/d*s;h.z+=dz/d*s;S.pace=p.sp=d>1?2.3:1.5;hero.rotation.y+=wr(atan2(dx,dz)-hero.rotation.y)*min(1,dt*8);h.y+=(room.floorY(h.x,h.z)-h.y)*min(1,dt*14);p.t=0}else{S.pace=p.sp=0;const e=wr(POST[3]-hero.rotation.y);hero.rotation.y+=e*min(1,dt*7);if(abs(e)<.03&&p.t>.55){p.go=false;p.t=0;hero.rotation.y=POST[3]}}
          return true}
        const t=p.t;p.sp=0;if(!p.out&&t>.15){p.out=true;const from=chestOf(SHE.O,V());L.off=false;L.from(SHE.O);L.do('calm',5);SHE.set(false);S.she=0;h.set(...SEAT);hero.rotation.y=0;S.sit=true;S.sitT=0;S.sitPose=1;king.resetCloth&&king.resetCloth();king.eyes.set(0,0);const hu=mkHusk();if(hu.mode!=='sit'){hu.g.visible=true;huskAt(...SEAT,0,true)}hu.k.head.getWorldPosition(a);const to=a.clone();path=wormWay(from,to,false);const e=path.points;e[e.length-2].set(to.x,to.y+.22,to.z+.34);path=new THREE.CatmullRomCurve3(e,false,'centripetal');worm.on(true);X.flash(from,10,0xff6a30);X.sfx('rune',.3,.55,.1);X.wind(1.3)}
        if(p.out){const k=(t-.15)/1.75;worm.draw(path,k<1?sm(k):1+(k-1)*1.2,.40,T,sm(k*6)*(1-sm((k-1.05)/.35)));if(k>1.4)worm.on(false);if(k>1&&!p.eye){p.eye=true;const hu=husk;hu.g.visible=false;king.eyes.set(1,X.eyes(),2.6);king.head.getWorldPosition(a);X.flash(a,16,0xff5a28);X.sfx('dragon',.25,.8,.1);X.shake(.2)}if(p.eye)seep(king,20,dt);if(t>OUT_T){S.poss=null;X.done(-1)}}}
      return true},
    get held(){return!!(S.poss&&S.poss.d<0&&!S.poss.go&&S.poss.out&&!S.poss.eye)},
    get speed(){return S.poss&&S.poss.go?S.poss.sp||0:0},
    // before and after the king's own skeleton
    sync(){const on=!!S.she&&!X.off();if(on!==(SHE?SHE.on:false)){if(on||SHE){she().set(on)}}return on},
    pre(){if(SHE&&SHE.on)SHE.pre()},
    after(dt,speed,look){if(SHE&&SHE.on){SHE.step(dt,S,{speed,look,wake});return true}return false},
    // the hall: who stands by the throne and who sits on it
    hall(dt,taken){const v=!!S.she||!!taken;if(!S.poss){room.lady.off=v;if(v){const h=mkHusk();if(!h.g.visible){huskAt(...SEAT,0,true);h.g.visible=true}}else if(husk&&husk.g.visible)husk.g.visible=false}huskStep(dt)},
    // the picture of the possession: he, the smoke, she
    cam(cam,dt){const p=S.poss,on=p&&!(p.d<0&&p.go)?1:0;if(on&&!film){film=1}if(!on)film=0;const end=p&&p.d>0&&p.t>IN_T-.45||p&&p.d<0&&p.t>OUT_T-.5;camW=cl(camW+(on&&!end?dt/.7:-dt/.9));if(camW<=0)return false;const k=sm(camW);
      if(p&&on){const O=room.g.position;if(p.d>0){const t=p.t,hx=p.in?0:hero.position.x-O.x,q=sm((t-1.5)/1.7);if(!p.c){p.c=[hx,hero.position.z-O.z];// the place from which the two stand furthest apart
              let best=-1;for(const c of EYE){const u=atan2(p.c[0]-c[0],p.c[1]-c[1]),v=atan2(POST[0]-c[0],POST[2]-c[1]),d=hypot(p.c[0]-c[0],p.c[1]-c[1]),s=min(.75,abs(wr(u-v)))-(d<2.2?1:0);if(s>best){best=s;p.eye0=c}}}
            const mx=(p.c[0]+POST[0])/2,mz_=(p.c[1]+POST[2])/2;a.set(mix(p.eye0[0],POST[0]+.75-.4*sin(t*.35),q),mix(2.75,1.3+1.55,q),mix(p.eye0[1],POST[2]+2.35,q));cp.copy(a);cl_.set(mix(mx,POST[0],q),mix(1.3+1.15,1.3+1.28,q),mix(mz_,POST[2],q))}
          else{const q=sm((p.t-.3)/1.8);cp.set(mix(1.3,-1.0,q),mix(2.9,2.5,q),mix(-9.2,-9.5,q));cl_.set(mix(1.6,0,q),mix(2.5,2.45,q),-12.9)}cp.add(O);cl_.add(O)}
      c0.copy(cam.quaternion);m4.lookAt(cp,cl_,UP);cq.setFromRotationMatrix(m4);cam.position.lerp(cp,k);cam.quaternion.copy(c0).slerp(cq,k);return true},
    clear(){if(worm)worm.on(false);if(SHE&&SHE.on&&!S.she)SHE.set(false)}};
  return A}
