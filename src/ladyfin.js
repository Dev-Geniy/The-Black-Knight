// ===== the finishing scenes of the warrior woman that nobody else has. The clock, the camera and the blood are those of finish.js; what her body does is written down
// the same way as her blows (ladymoves.js), only the beats are seconds of the scene. D.her is that record, and possess.js plays it instead of the king's pose.
// c.fly[i]: a blade that is out of the hand (0 left, 1 right), c.pull: a part of her body that has to be exactly there, c.hw: where the blades would be in her hands
import * as THREE from 'three';
import {BONE,fall,boneAt} from './foes.js';
import {LADY} from './lady.js';
import {beats} from './ladymoves.js';
const {sin,cos,atan2,hypot,min,max,PI,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),QT=()=>new THREE.Quaternion(),rnd=(a,b)=>a+random()*(b-a),FORE=V(0,0,1),UP=V(0,1,0),AX=V(1,0,0);
const tr=(t,K)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];return !b||t<=a[0]?a[1]:a[1]+(b[1]-a[1])*sm((t-a[0])/(b[0]-a[0]))};
const {SIDE}=LADY,L=SIDE[0],R=SIDE[1],BL=.60*1.12*.66;
const M=(t,b,r)=>[t,b,r,[-r[0],r[1],r[2],-r[3],r[4],r[5]]];// both hands alike
// the beats are given in seconds, the engine wants parts of the whole
const her=(T,m)=>{const s=q=>q/T,o={...m,T,k:m.k.map(q=>[s(q[0]),...q.slice(1)])};for(const n of['tr','tw','tuck'])if(m[n])o[n]=[s(m[n][0]),s(m[n][1]),...m[n].slice(2)];if(m.hop)o.hop=[s(m.hop[0]),s(m.hop[1]),m.hop[2]];if(m.belt)o.belt=m.belt.map(s);if(m.hd)o.hd=m.hd.map(q=>[s(q[0]),q[1]]);for(const n of['sp','fl'])if(m[n])o[n]={c:m[n].map(q=>[s(q[0]),q[1]])};if(m.st)o.st=m.st.map(q=>[q[0],s(q[1]),s(q[2]),...q.slice(3)]);for(const n of['legs','air'])if(m[n])o[n]=m[n].map(([f,K])=>[f,K.map(q=>[s(q[0]),...q.slice(1)])]);return beats(o,'her',0)};
// the king's own skeleton only waits: he is smoke
const wait=()=>({p:[-.42,1.05,.2],d:[-.2,-.6,.76],x:[0,1,.3],l:0,lh:[.4,1.2,.3],lw:0,bo:[0,0,0,0],lun:0,ff:0});
// how far she can jump back: walls and trees are behind her too
const room=(c,m)=>{let d=0;for(let q=.3;q<=m+.01;q+=.2){const p=V(c.h0.x-c.sf*q,c.h.y,c.h0.z-c.cf*q);if(c.X.blocked(p))break;d=q}return d};
const go=(c,w)=>{c.h.x=c.h0.x+c.sf*w;c.h.z=c.h0.z+c.cf*w};
// the eye of this very enemy, alive or thrown, and which way he looks
function eye(c,p,d){const b=c.z.b,A=b.M,o=BONE.HEA*12,J=b.k.J[BONE.HEA],x=J[0]+.032*c.mir,y=J[1]+.095,z=J[2]+.105;p.set(A[o]*x+A[o+1]*y+A[o+2]*z+A[o+3],A[o+4]*x+A[o+5]*y+A[o+6]*z+A[o+7],A[o+8]*x+A[o+9]*y+A[o+10]*z+A[o+11]);d&&d.set(-A[o+2],-A[o+6],-A[o+10]).normalize();return p}
const gore=c=>{const G=c.X.gore&&c.X.gore();return G&&G.bloody(c.z)?G:null};

// ---- the dagger goes into the eye; then she runs up, the first leg only pretends, the legs change in the air and the second one drives the dagger home (nidan-geri)
const e0=V(),e1=V(),d0=V(),q0=QT(),q1=QT(),q2=QT(),v0=V();
export const HER={
 geri:{T:3.4,D:1.45,side:0,warp:[[0,1.3],[.42,1.1],[.6,1.2],[.665,.4],[.83,.34],[.85,.08],[.93,.2],[1.05,.9],[1.6,1.1],[1.68,.45],[1.88,.3],[1.945,.05],[2.03,.09],[2.12,.45],[2.3,1.1],[2.6,.75],[2.9,.7],[3.4,1.1]],K:wait,
  her:her(3.4,{hop:[1.62,2.28,.60],tr:[2.55,2.86],tw:[2.88,3.28,2],hd:[[0,0],[1.7,-.1],[1.95,.12],[2.3,.15],[2.6,0]],
   k:[[.26,[-.80,-.05,.04,.12,-.04],[-.32,.26,-.14,-.10,.80,-.55],[.06,.10,.42,-.10,.55,.83]],[.55,[-1.05,-.16,.06,.10,-.10],[-.27,.40,-.20,.0,.55,-.83],[.02,.12,.46,-.05,.30,.95]],[.665,[.30,.22,-.03,.14,.20],[-.08,.20,.54,.0,-.05,1],[.32,-.08,.02,.55,.45,-.70]],[.82,[.75,.36,-.05,.18,.20],[.16,-.14,.42,.45,-.30,.84],[.40,-.06,-.18,.60,.30,-.74]],
    [1.06,[.10,.16,0,.12,.04],[-.24,-.06,.26,-.20,.40,.88],[.22,.02,.30,.20,.80,.55]],[1.30,[.24,.30,0,.10,.06],[-.30,-.05,.24,-.30,.35,.88],[.36,-.06,-.14,.60,.30,-.74]],[1.48,[-.24,.28,0,.10,.06],[-.36,-.06,-.14,-.60,.30,-.74],[.24,.0,.28,.20,.70,.68]],[1.62,[.10,.10,0,.20,.0],[-.38,-.20,-.10,-.50,-.40,-.76],[.38,-.20,-.10,.50,-.40,-.76]],
    [1.76,[-.15,-.02,0,.0,.0],[-.36,.30,.18,-.60,.70,.38],[.34,.24,.24,.60,.70,.38]],[1.94,[.34,-.44,.05,-.02,.0],[-.42,-.02,-.12,-.70,.10,-.70],[.40,.16,.16,.80,.40,.45]],[2.06,[.34,-.42,.05,-.02,.0],[-.42,-.02,-.12,-.70,.10,-.70],[.40,.16,.16,.80,.40,.45]],[2.30,[.0,.34,0,.40,.04],[-.36,-.10,.22,-.60,.10,.80],[.38,-.12,.16,.70,.10,.70]],
    [2.62,[-.18,.06,0,.10,.0],[-.44,.16,.20,-.40,.80,.44],[.30,-.16,.14,.40,-.40,.82]],[2.88,[-.28,.0,.02,.05,.0],[-.46,.18,.16,-.40,.88,.26],[.30,-.20,.12,.40,-.50,.76]],[3.4,[-.10,-.02,0,.04,.0],[-.32,-.28,.14,-.15,-.50,.84],[.33,-.34,.06,.20,-.60,.77]]],
   legs:[[1,[[1.06,0,-.10,.0,-.1],[1.15,1,-.09,.30,.08],[1.26,1,-.08,.02,.36],[1.42,1,-.08,.04,-.42],[1.50,1,-.09,.34,.0],[1.60,1,-.08,.0,.26],[1.70,1,-.08,-.14,-.10],[1.78,0,-.08,-.1,-.2]]],[0,[[1.06,0,.10,.0,.1],[1.18,1,.08,.04,-.36],[1.30,1,.09,.34,.0],[1.42,1,.08,.02,.38],[1.56,1,.08,.05,-.34],[1.64,1,.09,.36,.10],[1.72,0,.09,.4,.3]]]],
   air:[[0,[[1.62,0,.10,-.4,.2],[1.74,1,.09,-.05,.70],[1.83,1,.10,-.34,.46],[1.94,1,.12,-.50,-.12],[2.08,1,.12,-.58,-.08],[2.20,1,.12,-.74,.10],[2.28,0,.12,-.75,.1]]],[1,[[1.68,0,-.10,-.75,-.1],[1.77,1,-.10,-.52,-.26],[1.86,1,-.09,-.22,.30],[1.94,1,-.03,.06,.79],[2.03,1,-.03,.05,.79],[2.13,1,-.09,-.30,.34],[2.22,1,-.12,-.74,.0],[2.28,0,-.12,-.75,-.1]]]]}),
  V:(t,c)=>{const z=c.z,s=c.s;if(c.bk===undefined)c.bk=room(c,1.6);const hit=sm((t-.835)/.05),st=sm((t-.86)/.35),w=1.45+.75*st;
   if(!c.free){c.cp={w:sm(t/.2),ax:[-.5+.2*hit,-.4+.1*hit],el:[-.6,-.6],az:[-.2-.25*hit*(1-st),.2+.25*hit*(1-st)],tilt:.04-.26*hit+.12*st,hx:-.05-.42*hit+.22*st,jaw:.5+.7*hit,tz:.06*sin(t*15)*st,grab:hit>.5?c.eyeP:null,gw:sm((t-.95)/.2)*.85};c.near(w,sm(t/.3));c.vp.copy(z.g.position)}
   go(c,tr(t,[[0,0],[.40,-c.bk],[1.06,-c.bk],[1.62,.10],[1.94,.72],[2.28,.62],[3.4,.6]]));
   // where the dagger is
   const F=c.fly=c.fly||[null,null];c.eyeP=c.eyeP||V();if(z.b.M)eye(c,c.eyeP,d0);else c.eyeP.copy(c.chest());
   if(t<.655||t>2.87||!c.hw){F[1]=null;c.pull=null;return}
   const f=F[1]=F[1]||{p:V(),q:QT(),k:1,a:c.hw[1].p.clone(),aq:c.hw[1].q.clone()};/* the pommel is what the foot meets */const deep=t<1.945?.12:.12+.24*sm((t-1.945)/.03);e0.copy(c.eyeP).addScaledVector(d0,-(BL-deep));q0.setFromUnitVectors(FORE,d0);
   if(t<.84){const u=cl((t-.655)/.18);f.p.copy(f.a).lerp(e0,u);f.p.y+=.10*sin(u*PI);e1.copy(e0).sub(f.a).normalize();q1.setFromUnitVectors(FORE,e1).multiply(q2.setFromAxisAngle(AX,u*2*PI));f.q.copy(q1).slerp(q0,sm((u-.8)/.2))}
   else if(t<2.52){f.p.copy(e0);f.q.copy(q0)}
   else{// the smoke that lives in her calls the steel back
    if(!f.b){f.b=f.p.clone();f.bq=f.q.clone()}const u=sm((t-2.52)/.34),h=c.hw[1];f.p.copy(f.b).lerp(h.p,u);f.p.y+=.55*sin(u*PI);f.q.copy(f.bq).multiply(q1.setFromAxisAngle(AX,-u*4*PI)).slerp(h.q,sm((u-.7)/.3))}
   const k=sm((t-1.80)/.12)*(1-sm((t-2.03)/.12));c.pull=k>0?{b:[R.toe,R.ft],k,p:(c.pp=c.pp||V())}:null;if(k>0&&t<1.97)c.pp.copy(c.eyeP).addScaledVector(d0,-(BL-deep+.12))},
  ev:[[.12,c=>c.line()],[.6,c=>c.snd('air',.4,1.2)],[.665,c=>c.snd('sword',.45,1.5)],[.84,c=>{const G=gore(c),p=c.eyeP.clone();c.snd('hit',.5,1);c.thud(.6,60);c.shake(.22);c.stop(.04);c.roar(.42,1.2);c.hitFx(p,.55,0xc8d0dc,1);if(G){G.wet('thrust',p,d0.clone().negate(),.5);/* it goes on after the scene, so it asks the scene nothing */const at=c.eyeP,down=V(-c.sf*.3,-.8,-c.cf*.3),foe=c.z;G.bleed(()=>foe.b&&foe.b.M?[at,down]:null,1.6,.5)}else c.spark(p,14)}],[1.6,c=>{c.thud(.3,70);c.dust(c.h,3);c.snd('air',.4,.8)}],[1.74,c=>c.snd('air',.3,1.3)],
   [1.945,c=>{const G=gore(c),p=c.eyeP.clone(),d=d0.clone(),out=p.clone().addScaledVector(d,.2*c.s);c.kill();c.snd('hit',.6,.6);c.snd('clang',.25,1.3);c.snd('cannon',.18,1.2);c.thud(1,44);c.shake(.5);c.stop(.07);c.hitFx(p,.9,0xffc890,1);if(G){G.wet('shot',out,d,1.4,c.z);G.gash(c.z,p,d,{w:.045,l:.1,turn:rnd(-1,1),runs:7,len:.2,raw:4,jet:1.4})}else c.spark(p,26);c.drop(c.R(0,0,1),6.4,2.5)}],[2.28,c=>{c.thud(.4,60);c.dust(c.h,4)}],[2.52,c=>c.snd('rune',.25,1.3)],[2.86,c=>c.snd('sword',.4,1.25)]],
  cam:[[0,'two',1.30,1.15,.05,.02,3.9,3.3,46,43],[.46,'her',.62,.50,-.05,-.08,2.3,1.8,40,37],[.665,'blade',1.55,1.95,.02,.0,1.7,1.35,42,38],[.85,'face',2.35,2.15,.05,.02,1.35,1.2,36,33],[1.10,'her',1.25,1.4,-.10,-.14,3.0,3.1,48,48],[1.66,'her',1.45,1.55,-.20,-.14,2.9,2.5,46,42],[1.87,'blade',1.55,1.40,-.06,-.10,2.9,2.4,46,41],[2.10,'two',.85,.6,-.04,.04,4.6,5.2,50,52],[2.56,'her',.42,.22,-.10,-.14,2.6,2.1,42,39]]},

 // ---- she runs, her hands go to the ground, the legs come over and close round his neck; then the whole body goes back and takes him along over her head (the scissors of the head, huracanrana)
 scissors:{T:3.0,D:1.5,side:0,warp:[[0,1.3],[.42,1.2],[.92,1.05],[1.0,.22],[1.16,.32],[1.26,.8],[1.38,.4],[1.5,.42],[1.6,1.3],[1.665,.05],[1.75,.12],[1.95,.7],[2.4,.9],[3.0,1.1]],K:wait,
  her:her(3.0,{belt:[.12,2.05],tr:[9,9.1],fl:[[0,0],[.62,0],[.80,.20],[1.0,.53],[1.22,.55],[1.42,.30],[1.58,.06],[1.68,0],[3.0,0]],hop:[.62,1.66,.30],hd:[[0,0],[.6,.1],[.95,-.5],[1.3,-.5],[1.7,.1],[2.2,0]],tw:[2.25,2.7,1,1],
   k:[M(.20,[0,.20,0,.24,-.04],[-.32,-.20,.20,-.4,.1,.9]),[.44,[.20,.24,0,.10,.05],[-.30,-.05,.24,-.30,.35,.88],[.36,-.06,-.14,.60,.30,-.74]],M(.62,[0,.30,0,.16,.10],[-.18,.42,.28,.0,.8,.5]),M(.80,[0,.30,0,.0,.05],[-.17,.50,.12,.0,1,.1]),M(1.0,[0,-.12,0,.0,.0],[-.18,.52,.0,.0,1,.0]),M(1.22,[0,-.16,0,.0,.0],[-.18,.52,.0,.0,1,.0]),M(1.42,[0,.16,0,.0,.0],[-.18,.06,.50,.0,.1,1]),M(1.52,[0,.34,0,.12,.0],[-.18,-.22,.44,.0,-.4,.9]),M(1.60,[0,.62,0,.34,.0],[-.20,-.10,.46,.0,.0,1]),M(1.90,[0,.66,0,.42,.0],[-.22,-.30,.36,.0,-.4,.9]),
    M(2.16,[0,.40,0,.30,.0],[-.26,-.36,-.06,-.3,-.2,-.9]),[2.46,[-.30,.06,.03,.10,.0],[-.40,-.04,.26,-.60,.45,.66],[.36,-.02,.24,.60,.45,.66]],[3.0,[-.12,-.02,.02,.04,.0],[-.34,-.30,.12,-.15,-.50,.84],[.34,-.32,.08,.20,-.55,.80]]],
   legs:[[1,[[.22,0,-.10,.0,.1],[.34,1,-.09,.30,.08],[.46,1,-.08,.02,.36],[.60,1,-.08,.05,-.36],[.70,0,-.1,.2,-.3]]],[0,[[.22,0,.10,.0,.1],[.38,1,.08,.04,-.34],[.50,1,.09,.32,.0],[.62,1,.08,.0,.34],[.74,0,.08,.0,-.1]]]],
   air:[[1,[[.62,0,-.10,-.6,-.4],[.76,1,-.13,-.72,-.26],[.92,1,-.24,-.62,-.40],[1.0,1,-.085,-.54,-.56],[1.24,1,-.085,-.54,-.56],[1.42,1,-.085,-.74,-.20],[1.56,1,-.10,-.66,.02],[1.68,0,-.12,-.5,.1]]],[0,[[.66,0,.10,-.7,.1],[.80,1,.13,-.76,-.06],[.92,1,.24,-.62,-.40],[1.0,1,.085,-.54,-.56],[1.24,1,.085,-.54,-.56],[1.42,1,.085,-.74,-.20],[1.56,1,.10,-.66,.02],[1.68,0,.12,-.5,.1]]]]}),
  V:(t,c)=>{const z=c.z,s=c.s;if(c.bk===undefined)c.bk=room(c,1.0);
   if(!c.rag){const a=sm((t-.7)/.25);c.cp={w:sm(t/.2),ax:[-.6-.7*a,-.5-.8*a],el:[-.7,-.7],az:[-.2,.2],tilt:.06-.10*a,hx:-.05-.15*a,jaw:.5+.5*a};c.near(1.5,sm(t/.3));c.vp.copy(z.g.position)}
   const hz=.62;go(c,tr(t,[[0,0],[.26,-c.bk],[.36,-c.bk],[.80,.35],[1.5,.10],[1.75,-.25],[3.0,-.25]]));
   // the palms stand where they came down
   const k=sm((t-.74)/.14)*(1-sm((t-1.44)/.16));if(k>0){if(!c.pp){const x=c.h0.x+c.sf*hz,w=c.h0.z+c.cf*hz;c.pp=V(x,c.X.ground(x,w)+.09,w)}c.pull={b:[L.ha,R.ha],k,p:c.pp}}else c.pull=null},
  ev:[[.10,c=>c.line()],[.62,c=>{c.snd('air',.4,.9);c.thud(.3,70)}],[.84,c=>{c.thud(.4,60);c.pp&&c.dust(c.pp,4)}],[1.0,c=>{c.snd('hit',.4,.8);c.shake(.2);c.thud(.6,55);c.roar(.35,1.3);c.limp();
     c.after=()=>{const r=c.z.b.rag;if(!r||!r.P)return;if(c.t<1.70&&c.hb){const s=c.s;c.hb([L.ft,R.ft],v0);if(!c.p0)c.p0=[r.P[1].slice(),r.P[2].slice()];
       // his body goes round the outside of the circle: hangs down, flies up, falls beyond her
       const f=-PI/2+1.5*PI*tr(c.t,[[1.20,0],[1.66,1]]),y=sin(f),w=cos(f),k=sm((c.t-1.0)/.12),q=[[.23,1],[-.10,2]].map(([l,i],n)=>({i,p:[v0.x+c.sf*w*l*s,v0.y+y*l*s,v0.z+c.cf*w*l*s].map((x,j)=>c.p0[n][j]+(x-c.p0[n][j])*k)}));r.pin=q}else r.pin=null;c.lay()}}],
   [1.22,c=>{c.snd('air',.5,.7);c.snd('roar',.2,1.4)}],[1.665,c=>{const G=gore(c);c.kill();c.snd('hit',.6,.5);c.snd('cannon',.24,.8);c.thud(1,36);c.shake(.6);c.stop(.07);const p=boneAt(c.z,BONE.HEA,V());c.hitFx(p,1,0xc8d0dc,1);c.dust(p,10);if(G){G.wet('blunt',p,V(-c.sf*.4,.8,-c.cf*.4),1.2);G.spray(p,V(-c.sf*.5,.7,-c.cf*.5).normalize(),5,3,.8,true)}}],[2.12,c=>c.snd('sword',.35,1.1)],[2.4,c=>c.snd('sword',.25,1.4)]],
  cam:[[0,'two',1.30,1.2,.05,.02,3.7,3.3,46,44],[.46,'her',1.45,1.5,-.06,-.12,3.1,3.0,48,46],[.94,'two',1.35,1.1,-.12,-.06,2.7,2.3,44,40],[1.20,'her',1.55,1.72,-.10,-.06,4.0,4.4,50,52],[1.60,'two',1.70,1.85,.0,-.06,3.1,2.7,46,44],[2.0,'her',.55,.30,-.12,-.16,2.9,2.4,44,41]]},

 // ---- the dance: she turns with open arms, the blades leave her hands and go round her in a wide ring, through everybody who stands there, and come back
 dance:{T:3.5,D:0,all:1,last:2.3,warp:[[0,1.1],[.35,.8],[.7,.5],[.95,.30],[2.0,.34],[2.35,.5],[2.5,.9],[2.62,.35],[2.9,.7],[3.5,1.1]],K:wait,
  her:her(3.5,{sp:[[0,0],[.34,-.10],[.60,.25],[2.45,4.05],[2.62,4.0],[3.5,4.0]],hop:[.70,2.55,.16],tr:[.45,2.6],hd:[[0,0],[.6,.0],[1.4,-.12],[2.4,.05],[2.62,.2],[3.5,0]],
   k:[[.32,[-.70,.12,.06,.24,.0],[.10,-.10,.36,.80,.0,.60],[.02,-.02,.40,-.80,.10,.60]],M(.62,[0,.04,0,.12,.0],[-.44,.02,.16,-.96,.05,.26]),M(.90,[0,-.05,.04,.0,.0],[-.49,.10,.08,-.98,.10,.12]),M(1.6,[0,-.10,-.04,-.02,.0],[-.49,.16,.04,-.98,.15,.05]),M(2.3,[0,-.04,.03,.0,.0],[-.49,.10,.08,-.98,.10,.12]),M(2.48,[0,.10,0,.16,.0],[-.44,.0,.20,-.90,.0,.40]),M(2.64,[0,.50,0,.44,.06],[-.46,-.06,-.10,-.80,.05,-.60]),M(2.95,[0,.44,0,.40,.05],[-.45,-.04,-.14,-.75,.10,-.65]),M(3.5,[0,.02,0,.06,.0],[-.32,-.28,.14,-.15,-.50,.84])],
   legs:[[1,[[.66,0,.0,.0,.0],[.90,1,.03,.46,.16],[2.20,1,.03,.46,.16],[2.50,0,-.12,.0,-.12]]]]}),
  V:(t,c)=>{const F=c.fly=c.fly||[null,null],h=c.h;if(!c.hw||t<.82||t>2.42){if(t>2.42||t<.82)F[0]=F[1]=null}else{const out=tr(t,[[.82,0],[1.35,.55],[1.75,1],[2.05,.9],[2.42,0]]);
    F.forEach((_,i)=>{const w=c.hw[i],f=F[i]=F[i]||{p:V(),q:QT(),k:1},x=w.p.x-h.x,z=w.p.z-h.z,l=hypot(x,z)||1,r=l+(3.5-l)*out;f.p.set(h.x+x/l*r,w.p.y+(h.y+1.15+.18*sin(t*5+i*3)-w.p.y)*min(1,out*2),h.z+z/l*r);/* a wheel of steel */q0.setFromAxisAngle(UP,atan2(x,z)+t*34);f.q.copy(w.q).slerp(q0,sm(out*4))})}
   if(t<.5||t>2.4||!c.hw)return;c.ls=c.ls||[];const now=[0,1].map(i=>{const p=F[i]?F[i].p:c.hw[i].p;return[atan2(p.x-h.x,p.z-h.z),hypot(p.x-h.x,p.z-h.z)]}),was=c.az;c.az=now;if(!was)return;
   for(const q of c.X.foes(4.3)){if(q.cine)continue;const p=q.g.position,a=atan2(p.x-h.x,p.z-h.z),d=hypot(p.x-h.x,p.z-h.z)||1;for(let i=0;i<2;i++){const st=wr(now[i][0]-was[i][0]),to=wr(a-was[i][0]);if(st<=0||to<0||to>st||now[i][1]+.75<d)continue;c.ls.push(q);c.reap(q,a,d,2);break}}},
  ev:[[.05,c=>{c.line();c.snd('rune',.35,.8)}],[.45,c=>{c.title();c.snd('sword',.6,.9)}],[.84,c=>{c.snd('sword',.6,1.2);c.snd('air',.5,.7)}],[1.3,c=>c.snd('air',.5,.9)],[1.8,c=>c.snd('air',.5,.8)],[2.42,c=>{c.snd('sword',.5,1.3);c.snd('clang',.2,1.6)}],[2.62,c=>{c.thud(.9,40);c.shake(.4);c.dust(c.h,12);c.snd('cannon',.2,.8);for(const q of c.X.foes(3.9))if(!q.cine){const p=q.g.position;c.reap(q,atan2(p.x-c.h.x,p.z-c.h.z),hypot(p.x-c.h.x,p.z-c.h.z)||1,1)}}]],
  cam:[[0,'her',.55,.40,-.06,-.10,2.7,2.3,44,42],[.55,.5,.0,.34,5.0,0,1.05,50],[.98,'her',.9,.2,-.10,-.02,2.5,2.9,44,46],[1.40,-.3,-1.5,.62,7.0,0,1.0,52],[2.05,-1.5,-2.2,.16,5.6,0,1.1,48],[2.52,'her',.35,.1,-.10,-.16,3.1,2.5,46,42]]}};
const wr=a=>atan2(sin(a),cos(a));
// what she says, every line once before any comes again
export const LINES={geri:['Не моргай.','Лови. Это тебе.','Я никогда не промахиваюсь.','Смотри внимательно.'],scissors:['Полетай.','Падай красиво.','Земля тебя заждалась.','Голову выше. Вот так.'],dance:['Потанцуем?','В круг. Все сразу.','Один танец, и тишина.','Не толпитесь, хватит на всех.']};
export const HERNAMES={geri:'Не моргай',scissors:'Ножницы',dance:'Танец клинков'};
// which of them suit this enemy: a skeleton falls to pieces in her legs, a giant and a hound have no neck for them
export const herFit=z=>{const n=z.type;if(z.g.scale.x>1.4||n==='hound'||n==='ram')return[];return n==='skel'||n==='shield'||n==='brute'||n==='chief'?['geri','geri']:['geri','geri','scissors','scissors']};
