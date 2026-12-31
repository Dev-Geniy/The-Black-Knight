// ===== what the fighters of the Арена do with their bodies, each in his own way (the rules of the blows are in duel.js, the king's own movements in kinganim.js).
import {QPOSE,QST} from './consort.js';
const {PI,max,min}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)};
// ---- the queen: how she holds the revolver. For each hand (left, right): the wrist from the joint of the breast (x to her own side), where the thumb looks, where the fingers point, where the elbow looks
const H=(p,b,f,e)=>[...p,...b,...f,...e],AIM=[.02,.185,.440],REST=H([.105,-.185,.170],[-.25,.86,.40],[-.86,-.30,.40],[.88,-.30,-.40]);
Object.assign(QPOSE,{
 // both hands on the grip, the elbows a little bent
 two:[H([.030,.150,.415],[-.10,.90,.35],[-.45,.10,.88],[.70,-.70,0]),H(AIM,[0,1,0],[0,0,1],[.70,-.70,0])],
 // off the hip: the gun at the girdle, the left palm over the hammer; and the palm that has struck it
 fan:[H([-.075,-.035,.215],[-.20,.30,-.93],[-.93,-.20,.10],[.90,.10,-.30]),H([.150,-.150,.270],[0,1,0],[-.12,.04,1],[.75,-.35,-.60])],
 fan2:[H([-.020,-.110,.120],[-.20,.30,-.93],[-.90,-.30,-.20],[.90,.10,-.40]),H([.150,-.140,.255],[0,.99,-.12],[-.12,.16,.98],[.75,-.35,-.60])],
 // the barrel to the sky beside the cheek; the left arm holds the balance
 sky:[H([.340,-.060,.120],[.10,.40,.90],[.80,-.40,.40],[.60,-.40,-.70]),H([.165,.135,.215],[0,.10,-.99],[-.05,.99,.12],[.70,-.70,-.10])],
 // the arm goes wide, so that the turn throws it at the mark like a whip
 wide:[H([.300,.020,.180],[.10,.60,.80],[.90,-.10,.40],[.60,-.50,-.60]),H([.430,.120,.060],[0,1,0],[.95,.05,.30],[.40,-.85,-.30])],
 // the grip of the gun as a hammer: raised over the shoulder, then through his temple
 whip:[H([.120,.060,.330],[-.20,.90,.35],[-.40,.30,.86],[.80,-.55,-.20]),H([.280,.310,.040],[-.20,.30,-.93],[.10,.95,.30],[.90,.10,-.40])],
 whip2:[H([.250,-.120,-.060],[.10,.60,.80],[.60,-.60,-.50],[.60,-.30,-.70]),H([-.080,.030,.400],[.20,.95,.20],[-.88,-.20,.42],[.85,-.20,.30])],
 // the drum is out: the gun before the breast, the left hand feeds it
 drum:[H([-.005,-.020,.250],[-.30,.80,.50],[-.80,.10,.55],[.85,-.50,-.10]),H([.095,-.045,.250],[-.60,.70,-.30],[-.35,.45,.82],[.75,-.65,-.10])],
 // the skirt gathered with the left hand for the kick, the gun away to the side
 lift:[H([.150,-.260,.170],[-.20,.80,.55],[.10,-.95,.30],[.85,-.20,-.45]),H([.360,-.050,.060],[0,.90,.40],[.50,-.30,.80],[.60,-.50,-.60])]});
const S0=(h,y,t,l,f)=>({h,y,t,l,k:0,f});
Object.assign(QST,{two:S0(.05,.02,0,.05,[[.12,.10,.16,0],[.11,-.12,.30,.10]]),fan:S0(-.4,.16,-.10,-.06,[[.13,.12,.20,0],[.12,-.10,.40,0]]),sky:S0(-.5,.30,-.10,-.03,[[.09,.02,.30,0],[.09,-.06,.20,.10]]),wide:S0(.2,-.30,-.25,.02,[[.10,.10,.10,0],[.12,-.12,.40,.2]]),whip:S0(-.4,-.25,-.35,-.05,[[.10,.12,.10,0],[.10,-.12,.40,.1]]),whip2:S0(.4,.35,.45,.14,[[.10,.12,.10,0],[.11,-.12,.40,.3]]),drum:S0(.5,.12,-.05,.04,[[.09,-.05,.25,0],[.09,.10,.10,0]]),lift:S0(.9,.10,-.05,-.12,[[.06,0,.10,0],[.08,.05,.10,.1]])});
QST.fan2=QST.fan;
// ---- the blows of the queen beat by beat: [time, pose, turn of the whole body, how deep she sinks, bend forward, bend aside, height above the stone]
const W=2*PI,F_=[.16,.33,.5],flick=l=>l.flatMap(([t,...r])=>[[t-.075,'fan',...r],[t,'fan2',...r]]);
export const QUEEN={
 // it is over: the barrel by the lips, the smoke goes up
 cool:[[0,'sky',.10,0,-.03,0],[.7,'sky',.16,.01,-.05,.04],[1.7,'sky',.12,0,-.03,.02]],
 r1:[[0,'aim',0,0,0,0],[.5,'aim',0,0,0,0]],
 // the second one from under the other shoulder: half a step aside and lower
 r2:[[0,'two',-.18,.02,0,0],[.12,'two',-.22,.05,.04,.04],[.5,'two',0,.01,0,0]],
 // the third out of a full turn: the skirt opens, the arm comes round and stops at him
 r3:[[0,'wide',0,.02,0,0],[.06,'wide',-.5,.06,.02,.05],[.30,'wide',-W+.35,.05,.03,-.06],[.34,'aim',-W,.03,.02,0],[.78,'aim',-W,0,0,0]],
 aim:[[0,'sky',.12,0,-.03,0],[.38,'sky',.14,.01,-.05,0],[.46,'two',.02,.04,.03,0],[.80,'two',0,.05,.04,0],[1.02,'sky',.08,.01,-.03,0],[1.25,'aim',0,0,0,0]],
 hop:[[0,'aim',0,.08,.06,0,0],[.14,'aim',.10,.02,-.10,.05,.26],[.30,'aim',.12,0,-.12,.05,.30],[.44,'aim',.05,.12,.05,0,0],[.78,'aim',0,0,0,0,0]],
 fan:[[0,'fan',.06,.06,-.03,0],...flick(F_.map((t,i)=>[t,.10-.05*i,.10,-.05,.02])),[.62,'fan',0,.05,0,0],[.70,'aim',0,0,0,0]],
 // three shots in a waltz: she turns once between them and goes round him
 dance:[[0,'wide',0,.04,0,0],[.20,'aim',0,.05,0,.08],[.27,'aim',0,.05,0,.08],[.45,'sky',-PI,.02,-.05,-.05],[.56,'wide',-W+.6,.05,0,.06],[.60,'two',-W,.07,.04,.04],[.72,'two',-W,.06,.03,0],[.86,'sky',-W*1.5,.02,-.05,.05],[.97,'wide',-W*2+.5,.08,.03,-.05],[1.02,'aim',-W*2,.10,.05,0],[1.3,'aim',-W*2,0,0,0]],
 blank:[[0,'fan',0,.05,.05,0],[.30,'fan',0,.09,.08,0],[.34,'fan2',.05,.05,-.10,0],[.6,'sky',.1,.02,-.05,0],[.82,'aim',0,0,0,0]],
 // out of the smoke on one knee, the gun already at his breast
 slide:[[0,'two',.35,.30,.05,.10],[.20,'two',.12,.36,.05,.04],[.42,'two',.05,.33,.03,0],[.72,'aim',0,.02,0,0]],
 whip:[[0,'whip',-.35,.02,-.05,.05],[.18,'whip',-.40,.03,-.06,.05],[.26,'whip2',.25,.09,.16,-.05],[.42,'whip2',.45,.09,.15,-.05],[.74,'aim',0,0,0,0]],
 kick:[[0,'lift',0,.05,0,0],[.20,'lift',-.10,.01,-.14,.05],[.38,'lift',-.15,-.01,-.26,.05],[.52,'lift',-.12,0,-.20,.04],[.88,'aim',0,0,0,0]],
 load:[[0,'drum',.15,0,.02,0],[1.12,'drum',.12,0,.03,0],[1.2,'sky',.05,0,-.03,0],[1.35,'aim',0,0,0,0]],
 // six bullets: three off the hip, a turn, two with both hands, and the last one slowly, from the sky down
 uolga:[[0,'fan',.10,.08,0,0],...flick([.30,.48,.66].map((t,i)=>[t,.16-.08*i,.12,-.05,.03])),[.70,'wide',-.4,.04,0,0],[.82,'two',-W,.06,.03,0],[.92,'two',-W,.06,.03,.05],[1.02,'two',-W,.08,.04,-.05],[1.10,'sky',-W,.02,-.10,0],[1.19,'two',-W,.10,.06,0],[1.30,'two',-W,.09,-.02,0],[1.45,'sky',-W,.0,-.05,0],[1.6,'aim',-W,0,0,0]]};
// the kick of the queen: [time, weight, to the side, height, forward]
const KICK=[[.0,0,.05,.05,.0],[.16,.8,.04,.42,.16],[.30,1,.0,.74,.52],[.38,1,.0,.80,.80],[.50,1,.0,.76,.74],[.64,.8,.04,.34,.22],[.80,0,.05,.05,.05]];
const mixAt=(K,t,from,o)=>{let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1],k=sm((t-a[0])/max(1e-4,b[0]-a[0]));for(let c=from;c<a.length;c++)o[c]=a[c]+((b[c]??0)-a[c])*k;o[1]=from>1?t>=b[0]?b[1]:a[1]:o[1];return o};
const O1=[0,'',0,0,0,0,0],O2=[0,0,0,0,0];
export function queenAt(act,t){const K=QUEEN[act];if(!K)return null;O1.fill(0);mixAt(K,t,2,O1);let leg=null;if(act==='kick'){mixAt(KICK,t,1,O2);leg=O2}return{pose:O1[1],yaw:O1[2]||0,sink:O1[3]||0,lean:O1[4]||0,roll:O1[5]||0,up:O1[6]||0,leg}}
// ---- the warrior of the shadow: his own school. He stands low, the blade comes out of the hip or from above, and between two cuts the leg speaks.
// The notation is that of the king's swings (kinganim.js): [part of the time, grip, blade, turn of the trunk, lean, tilt, crouch]
export const NINJA={
 // out of the scabbard at the left hip: one hand, one line from left to right
 iai:{n:'iai',T:.6,hit:.42,reach:.3,ff:1,l:0,lu:1.3,tr:[.3,.62],v:[-1,.25],k:[[.28,[.44,.98,.0],[.42,-.22,-.88],.95,.24,-.06,.28],[.36,[.30,1.04,.40],[.86,-.1,.5],.52,.26,-.04,.28],[.43,[-.04,1.26,.68],[.02,.08,1],-.12,.20,.02,.22],[.52,[-.46,1.48,.44],[-.90,.28,.34],-.86,.08,.08,.18],[.74,[-.62,1.52,.06],[-.78,.34,-.52],-1.10,.02,.08,.18],[1,[-.44,1.3,.14],[-.5,.6,-.4],-.6,.05,.03,.14]]},
 // the slope of a roof: from the right shoulder down to the left knee, both hands, down to the stone
 kesa:{n:'kesa',T:.62,hit:.46,reach:.3,power:1.1,ff:0,lu:1.2,tr:[.3,.66],v:[.7,-.8],k:[[.28,[-.44,1.88,-.02],[-.42,.62,-.66],-.95,-.14,.10,.10],[.39,[-.32,1.76,.42],[-.52,.72,.46],-.45,.08,.06,.16],[.46,[.04,1.26,.68],[.06,-.06,1],.16,.34,-.04,.30],[.56,[.38,.78,.42],[.70,-.64,.32],.74,.48,-.12,.42],[.78,[.44,.74,.16],[.72,-.60,-.34],.92,.44,-.12,.42],[1,[.28,1.0,.24],[.7,.1,-.5],.55,.18,-.04,.24]]},
 // a mill close to the ground: the whole of him turns, the blade mows the knees
 mill:{n:'mill',T:.8,hit:.5,reach:.55,all:1,spin:1,ff:1,l:0,tr:[.22,.8],v:[1,-.1],k:[[.22,[-.44,1.0,.0],[-.82,-.10,-.56],-.8,.20,.06,.40],[.36,[-.42,.84,.40],[-.90,-.26,.40],-.1,.30,.08,.48],[.76,[-.42,.82,.42],[-.88,-.28,.44],0,.30,-.06,.46],[.88,[-.2,.98,.48],[-.1,.1,.98],.15,.18,0,.30],[1,[.05,1.05,.4],[.4,.4,.8],.15,.10,0,.18]]},
 // a kick out of the turn, the heel at the height of the chest; the blade is drawn back to keep the balance
 heel:{n:'heel',T:.86,hit:.64,reach:0,power:.8,ff:0,l:0,spin:1,lu:.25,tr:[2,3],leg:[[.20,0,-.1,.0,.0],[.44,1,-.12,.46,.10],[.56,1,-.14,.86,.46],[.64,1,-.04,1.06,.98],[.72,1,.0,1.0,.90],[.84,1,-.1,.4,.30],[.96,0,-.1,.0,.1]],k:[[.22,[-.50,1.2,.08],[-.5,.5,-.6],-.45,.12,.04,.20],[.46,[-.60,1.2,-.10],[-.7,.3,-.6],-.10,-.10,.08,.08],[.64,[-.66,1.26,-.20],[-.76,.3,-.56],.35,-.42,.16,.0],[.78,[-.60,1.22,-.10],[-.7,.35,-.6],.25,-.22,.10,.06],[1,[-.36,1.1,.24],[-.2,.6,.6],0,.06,0,.16]]},
 // he comes down with the blade on the helmet: a leap, both hands, the landing on a bent knee
 helm:{n:'helm',T:.9,hit:.6,reach:.5,power:1.6,hop:.62,ff:0,lu:1.2,tr:[.42,.72],v:[0,-1],k:[[.30,[-.05,1.96,-.06],[-.1,.1,-.99],-.15,-.10,0,.30],[.46,[-.02,2.16,.10],[0,.4,-.9],-.05,-.30,0,-.04],[.54,[0,2.02,.44],[0,.86,.5],0,0,0,0],[.60,[0,1.34,.68],[0,.0,1],0,.40,0,.26],[.66,[0,.80,.58],[0,-.6,.8],0,.60,0,.50],[.84,[0,.78,.56],[0,-.62,.78],0,.56,0,.50],[1,[-.05,1.0,.42],[.1,.4,.9],0,.18,0,.24]]},
 // out of the dash on his knees: he slides under the blade, his own goes across the thighs
 slip:{n:'slip',T:.66,hit:.40,reach:.4,power:1.2,ff:1,l:0,lu:1.7,tr:[.2,.62],v:[1,.1],k:[[.18,[-.56,.88,-.14],[-.72,-.1,-.70],-1.1,.36,.10,.56],[.31,[-.46,.80,.36],[-.90,-.18,.36],-.55,.40,.08,.60],[.41,[.0,.86,.66],[-.02,-.1,1],.15,.34,0,.58],[.54,[.44,.96,.38],[.92,.05,.26],.85,.24,-.08,.50],[.78,[.50,1.1,.06],[.7,.25,-.66],1.1,.12,-.06,.34],[1,[.2,1.12,.3],[.5,.6,.4],.4,.05,0,.16]]},
 // the answer: under the arm that has struck, the point goes up beneath the ribs, one arm quite straight
 swallow:{n:'swallow',T:.6,hit:.40,reach:1,narrow:1,power:1.3,ff:1,l:0,lu:1.5,tr:[.24,.56],k:[[.20,[-.34,.96,-.22],[.10,.12,.98],-1.0,.18,.06,.36],[.36,[-.02,1.12,.70],[0,.34,.95],.70,.32,-.04,.42],[.43,[.02,1.26,.84],[0,.46,.90],.86,.26,-.04,.34],[.66,[.02,1.26,.76],[0,.46,.90],.78,.24,-.02,.32],[1,[-.12,1.1,.42],[.1,.6,.75],0,.06,0,.16]]},
 // behind his back: both hands on the hilt, straight down between the shoulders
 back:{n:'back',T:.9,hit:.5,reach:.6,narrow:1,power:1.5,ff:1,lu:1.1,tr:[.36,.62],k:[[.30,[-.04,2.04,.08],[.05,-.45,.90],-.12,-.26,0,.02],[.44,[0,1.98,.38],[0,-.62,.78],0,-.04,0,.04],[.50,[0,1.50,.74],[0,-.60,.80],.05,.34,0,.22],[.72,[0,1.44,.72],[0,-.62,.78],.05,.38,0,.26],[1,[-.1,1.12,.42],[.1,.5,.8],0,.10,0,.14]]},
 // the hand opens like a fan: three knives at once
 fan:{n:'fan3',T:.8,hit:.5,reach:0,ff:0,l:1,lu:.6,tr:[2,3],k:[[.30,[-.40,1.1,-.12],[-.5,.2,-.8],-.95,.14,.06,.30],[.46,[-.50,1.2,.20],[-.8,.2,.1],.30,.24,-.04,.30],[.56,[-.56,1.2,.02],[-.8,.2,-.5],.80,.22,-.06,.28],[.8,[-.50,1.16,.04],[-.7,.3,-.5],.60,.12,-.04,.22],[1,[-.36,1.1,.24],[-.2,.6,.6],0,.06,0,.16]]}};
