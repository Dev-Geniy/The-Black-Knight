// ===== how the King of Ash moves. It is the armour of his son, and not one movement of his son's. He was a king of the old school: the left hand lies behind his back, the right one alone carries a sword that others lift with two.
// He never hurries: the sword is dragged behind him and cuts the black crust, then one step, one blow, and he stands and looks at what came of it. Only when his gifts run out does the second hand come to the hilt
// Every gift of the seven kings has a gesture of its own: he does not cast, he gives an order. p the hilt, d where the blade points, bo turn, lean, tilt, crouch; lh the left hand in places round him
import {ready} from './kinganim.js';
const {sin,cos,max,min}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},L=(t,a,b)=>sm((t-a)/(b-a)),bump=(t,a,b,c,d)=>L(t,a,b)*(1-L(t,c,d));
const BACK=[.10,1.06,-.27],mv=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
// at rest and walking: the point of the sword on the ground behind him, the hand behind the back
export const DRAG={p:[-.50,1.02,.02],d:[-.34,-.66,-.67],x:[0,.7,-.66],l:1,r:1,lh:BACK};
// when three gifts are gone he carries it before him; at the last ones he holds it with both hands, low
export const WARY={p:[-.46,1.16,.34],d:[-.18,-.52,.83],x:[0,.83,.52],l:1,r:1,lh:BACK};
export const GRIM={p:[-.20,1.02,.42],d:[.42,.50,.76],x:[0,-.6,.76],l:1,r:1};
export const own=ph=>ph<2?DRAG:ph<5?WARY:GRIM;
const B=o=>ready({l:1,lh:BACK,ff:1,...o});
export const BLOW={
 // the sentence: the sword goes straight up in one hand, stands there as long as a breath, and falls
 verdict:B({n:'verdict',T:1.62,hit:.60,power:1.8,lu:1.1,tr:[.55,.64],v:[0,-1],k:[[.28,[-.40,1.98,.10],[-.06,1,.02],-.34,-.10,.05,-.02],[.50,[-.38,2.12,.02],[-.02,.94,-.34],-.42,-.22,.06,-.04],[.555,[-.26,1.86,.50],[0,.62,.78],-.08,.10,.02,.05],[.60,[-.12,1.10,.66],[0,-.24,.97],.26,.48,-.05,.30],[.80,[-.12,1.02,.62],[0,-.40,.92],.26,.46,-.05,.31],[1,[-.42,1.08,.20],[-.24,-.62,.4],0,.06,0,.04]]}),
 // the mower: the arm goes out to its whole length at the height of the belt, the trunk hardly bends
 mow:B({n:'mow',T:1.18,hit:.52,lu:1.3,tr:[.40,.74],v:[1,-.05],k:[[.34,[-.62,1.42,-.24],[-.66,.24,-.72],-1.28,-.04,.08,.06],[.45,[-.70,1.26,.26],[-.96,-.02,.24],-.70,.08,.05,.14],[.52,[-.24,1.18,.70],[-.14,-.08,.98],.02,.16,0,.18],[.60,[.30,1.22,.56],[.92,.02,.38],.78,.12,-.08,.15],[.78,[.44,1.42,.18],[.66,.42,-.62],1.16,-.02,-.10,.06],[1,[.16,1.30,.34],[.60,.52,-.2],.50,.02,-.03,.03]]}),
 // and back with the outside of the hand: short, from the elbow, with contempt
 back:B({n:'back',T:.92,hit:.46,lu:1.2,ff:0,tr:[.32,.72],v:[-1,.15],k:[[.26,[.40,1.34,.16],[.72,.34,-.60],1.12,.02,-.08,.06],[.38,[.34,1.30,.52],[.92,.06,.38],.56,.12,-.04,.13],[.46,[-.10,1.36,.72],[.06,.10,.99],-.10,.10,.02,.12],[.56,[-.56,1.52,.46],[-.88,.26,.38],-.70,-.02,.08,.06],[.74,[-.66,1.62,.08],[-.74,.46,-.48],-1.02,-.08,.10,.02],[1,[-.50,1.16,.10],[-.34,-.56,-.4],-.20,.02,.02,.02]]}),
 // the long thrust of the old fencers: the left hand flies out behind, the whole of him is one line from the heel to the point
 lunge:B({n:'lunge',T:1.36,hit:.50,narrow:1,power:1.4,lu:1.75,lh:[.62,1.52,-.46],tr:[.40,.62],k:[[.32,[-.52,1.36,-.30],[.16,.02,.98],-1.10,-.16,.05,.16],[.41,[-.48,1.36,-.24],[.12,.02,.99],-1.06,-.12,.05,.20],[.50,[-.02,1.40,.80],[0,-.02,1],.72,.34,-.02,.34],[.66,[-.02,1.40,.80],[0,-.03,1],.74,.35,-.02,.35],[.80,[-.20,1.26,.50],[-.06,.2,.96],.2,.12,0,.14],[1,[-.46,1.10,.18],[-.2,-.56,.5],0,.04,0,.03]]}),
 // for the one who came too near, a boot in the chest
 boot:B({n:'kick',T:.98,hit:.44,power:.4,l:1,ff:0,lu:.2,tr:[2,3],leg:[[.14,0,-.1,.0,.0],[.30,1,-.1,.56,.14],[.38,1,-.09,.82,.30],[.44,1,-.06,.86,1.0],[.58,1,-.06,.84,.98],[.70,1,-.1,.5,.36],[.88,0,-.1,.0,.1]],k:[[.26,[-.60,1.20,.0],[-.42,-.4,-.7],-.30,-.10,.03,.06],[.38,[-.64,1.22,-.06],[-.5,-.3,-.76],-.05,-.26,.03,.02],[.45,[-.68,1.26,-.14],[-.6,-.16,-.76],.34,-.36,.05,-.02],[.60,[-.66,1.24,-.12],[-.58,-.2,-.76],.30,-.32,.04,0],[.78,[-.54,1.10,.04],[-.38,-.58,-.6],.08,.04,.01,.10],[1,[-.50,1.04,.04],[-.34,-.64,-.6],0,.04,0,.03]]}),
 // both hands. He turns round with the whole weight of the sword, low over the crust: leap over it
 wheel:B({n:'spin',T:1.55,hit:.56,all:1,spin:1,power:1.5,lh:null,lu:1.1,tr:[.30,.86],v:[1,0],k:[[.30,[-.50,1.10,-.10],[-.80,-.10,-.58],-1.10,.14,.08,.28],[.42,[-.42,.96,.38],[-.92,-.20,.34],-.30,.24,.10,.40],[.80,[-.38,.94,.44],[-.86,-.22,.46],0,.24,-.06,.38],[.90,[-.1,1.02,.5],[.1,-.05,.99],.24,.14,0,.18],[1,[-.18,1.04,.42],[.40,.48,.76],.06,.05,0,.06]]}),
 // the sword goes into the floor to the middle of the blade: the stones and the roots hear it
 bury:B({n:'bury',T:1.5,hit:.42,all:1,power:2,lh:null,lu:.8,ff:0,tr:[.34,.44],v:[0,-1],k:[[.24,[-.05,1.98,.30],[0,-1,.06],-.08,-.20,.02,-.03],[.34,[-.02,2.10,.26],[0,-1,.04],0,-.26,.02,-.05],[.42,[0,1.02,.50],[0,-1,-.02],0,.40,0,.36],[.72,[0,1.00,.50],[0,-1,-.03],0,.43,0,.38],[.86,[-.10,1.40,.42],[0,-1,.02],-.10,.06,.01,.05],[1,[-.44,1.12,.12],[-.3,-.66,-.2],0,.03,0,.02]]})};
// ---- the gestures: T how long, K(t) the pose
const K0={spin:0,x:[0,1,0],l:1,up:0,hn:0,ht:0,lun:.3,ff:0,lw:1,fist:.35,bo:[0,0,0,0]},P=o=>({...K0,...o}),R=DRAG;
const base=(k,o)=>P({p:mv(R.p,o.p||R.p,k),d:mv(R.d,o.d||R.d,k),x:o.x||[0,.7,-.66],lh:mv(BACK,o.lh||BACK,k),bo:mv([0,0,0,0],o.bo||[0,0,0,0],k),hn:(o.hn||0)*k,ht:(o.ht||0)*k,up:(o.up||0)*k,fist:o.fist??.35,lun:(o.lun??.3)});
export const SIGN={
 // the gift is shown: he holds it out to his son on the open palm, and closes the hand
 show:{T:1.8,K:t=>{const k=bump(t,0,.5,1.5,1.8),c=L(t,1.05,1.3);return base(k,{lh:mv([.34,1.62,.62],[.26,1.74,.44],c),bo:[-.26+.1*c,-.06-.06*c,.02,0],hn:.12-.2*c,ht:.16,fist:.05+.9*c})}},
 // the mirror: the flat of the blade before the face, the palm slides along it, and there are more of him
 queen:{T:1.7,K:t=>{const k=bump(t,0,.4,1.4,1.7),s=L(t,.45,1.2);return base(k,{p:[-.34,1.62,.46],d:[1,.10,.12],x:[0,1,0],lh:[-.10+.62*s,1.70+.03*s,.52],bo:[.10-.3*s,-.04,.02,0],hn:.10,ht:.3*s-.15,fist:.05})}},
 // the ravens: the hand is thrown to the sky, the fingers call them down
 raven:{T:1.6,K:t=>{const k=bump(t,0,.35,1.3,1.6),d=L(t,.85,1.05);return base(k,{lh:mv([.52,2.30,.10],[.30,1.52,.84],d),bo:[-.34+.62*d,-.22+.40*d,.08-.12*d,.12*d],hn:-.45+.5*d,fist:.05+.3*d})}},
 // the sand: he takes a handful of the floor and lets the wind have it, then he is not there
 sand:{T:1.25,K:t=>{const d=bump(t,0,.35,.45,.75),b=L(t,.6,.95);return base(1,{lh:mv(mv(BACK,[.36,.42,.62],d),[.78,1.66,.50],b),bo:[.30*d-.45*b,.62*d-.06*b,.06*d,.42*d],hn:.2*d-.1*b,fist:d>.5?.9:.1})}},
 // the sea: both arms rise, slowly, as if the water were heavy, and all of him rises with them
 siren:{T:2.0,K:t=>{const k=bump(t,0,.2,1.6,2.0),u=L(t,.1,1.35),w=.03*sin(t*6);return base(k,{p:mv([-.62,.86,.34],[-.66,2.06,.24],u),d:mv([-.5,-.5,.6],[-.42,.90,.05],u),lh:mv([.62,.78,.40],[.70,2.14,.26],u),bo:[w,.26-.48*u,0,.26*(1-u)-.03],hn:.2-.45*u,fist:.05})}},
 // the fire: he draws the air in with his chest and head, and it comes out of the visor
 breath:{T:4.7,K:t=>{const i=bump(t,0,.5,.55,.72),o=bump(t,.58,.78,4.2,4.7),s=.02*sin(t*37)*o;return base(max(i,o),{p:mv([-.70,1.34,-.10],[-.72,1.06,.10],o),d:[-.62,-.40,-.66],lh:mv([.16,1.40,.30],[.66,1.10,-.10],o),bo:[s,-.34*i+.42*o,s,-.04*i+.20*o],hn:-.40*i-.34*o,fist:.7,lun:.8})}},
 // it went through the armour: he looks at the place, and then at you
 pain:{T:1.15,K:t=>{const k=bump(t,0,.10,.75,1.15),l=L(t,.45,.8);return base(k,{p:[-.56,1.0,.2],d:[-.3,-.86,.3],lh:[.10,1.24,.34],bo:[.30-.14*l,.40-.16*l,.12,.20-.1*l],hn:.32-.45*l,fist:.5,lun:.5})}}};
