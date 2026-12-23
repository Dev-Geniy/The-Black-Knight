// ===== finishing scenes: the king and one enemy on a common clock, with a camera of its own and time that slows down
import * as THREE from 'three';
import {fall,lie,pose,boneAt,rebake,throwBody,sever,BONE} from './foes.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},PI=Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),rnd=(a,b)=>a+Math.random()*(b-a);
// value on a track of keys [time, value, how it goes there]: s smooth, i speeds up (a strike), o brakes, l even
const ez={s:sm,i:u=>u*u*u,o:u=>1-(1-u)*(1-u)*(1-u),l:u=>u};
const tk=(t,K)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];if(!b||t<=a[0])return a[1];const u=(ez[b[2]]||sm)((t-a[0])/(b[0]-a[0]));return Array.isArray(a[1])?a[1].map((x,j)=>x+(b[1][j]-x)*u):a[1]+(b[1]-a[1])*u};
const B=(Y,L=0,Z=0,C=0)=>[Y,L,Z,C];
export const NAMES={throat:'Рука короля',head:'Обезглавлен',impale:'Вознесение',verdict:'Приговор',blind:'Не глядя',giant:'Падение исполина',whirl:'Круг смерти'};

/* A scene: T length, warp time speed, K the pose of the king (places round him, he looks along +z, his height is 2),
   V the enemy, ev what happens and when, cam shots: [time, angle from → to, height, distance, look: 0 king 1 enemy, look height, lens] */
const SC={
 throat:{T:2.75,D:.98,warp:[[0,1],[.3,.75],[.72,.62],[1.24,.8],[1.36,.16],[1.52,.2],[1.95,.7],[2.75,1]],
  K:(t,c)=>{const n=c.ny;return{p:tk(t,[[0,[-.42,1.05,.15]],[.9,[-.48,1.12,-.1]],[1.24,[-.46,1.16,-.24]],[1.37,[-.13,1.36,.3],'i'],[1.95,[-.12,1.38,.32]],[2.15,[-.42,1.12,-.12]],[2.75,[-.42,1.05,.2]]]),d:tk(t,[[0,[-.1,-.5,.8]],[.9,[.2,.12,1]],[1.24,[.26,.2,.95]],[1.37,[.2,.2,.96]],[1.95,[.2,.22,.95]],[2.15,[.15,.1,1]],[2.75,[-.2,-.6,.7]]]),x:[0,1,0],l:tk(t,[[0,1],[2.4,1],[2.7,0]]),
    lh:tk(t,[[0,[.36,1.3,.3]],[.2,[.08,n,.66],'o'],[.34,[.06,n+.02,.6]],[.72,[.09,1.93,.6]],[1.24,[.09,1.95,.58]],[1.4,[.09,1.9,.52]],[2.0,[.09,1.88,.54]],[2.28,[.62,1.35,.5],'i'],[2.75,[.4,1.1,.2]]]),lw:tk(t,[[0,0],[.12,1],[2.45,1],[2.72,0]]),fist:t<.18?.12:t<2.2?.72:.2,
    bo:tk(t,[[0,B(0)],[.22,B(-.5,.14,0,.06)],[.72,B(-.42,-.1,.03,0)],[1.24,B(-.62,-.08,.04,.04)],[1.37,B(-.12,.08,0,.1),'i'],[1.95,B(-.12,.05,0,.08)],[2.28,B(.35,.12,-.05,.06)],[2.75,B(0)]]),lun:tk(t,[[0,0],[.25,.55],[1.24,.6],[1.37,.95],[2.3,.8],[2.75,0]]),ff:0,hn:tk(t,[[0,0],[.7,-.2],[2,-.2],[2.4,.05]])}},
  V:(t,c)=>{c.cp={w:sm(t/.2),hang:sm((t-.3)/.3)*(1-0*t),ax:[-.5,-.5],el:[-.6,-.6],az:[-.12,.12],tilt:-.06+.1*sm((t-1.37)/.2),hx:-.3+.55*sm((t-1.5)/.4),jaw:t<1.37?.75:1.1-.6*sm((t-1.6)/.4),tz:.07*Math.sin(t*17)*(1-sm((t-1.3)/.1)),kick:(1-sm((t-1.3)/.25))*sm((t-.3)/.3)*.8,kf:8,grab:c.wrist,gw:sm((t-.12)/.15)*(1-sm((t-1.5)/.35))};c.toHand=sm(t/.2);if(!c.free)c.hold()},
  ev:[[.18,c=>{c.snd('hit',.3,.7);c.shake(.16);c.thud(.4,70)}],[.32,c=>c.roar(.3,1.25)],[1.35,c=>{c.kill();c.stab(1.2);c.shake(.34)}],[1.97,c=>c.snd('sword',.35,.7)],[2.2,c=>{c.drop(c.R(1,0,.35),5.2,1.2)}]],
  cam:[[0,1.15,.8,.1,3.5,.5,1.7,44],[.66,2.62,2.42,-.12,1.75,.9,2.05,40],[1.12,1.75,1.45,-.1,2.7,.6,1.72,42],[1.5,.95,.35,-.16,2.5,.5,1.8,40],[2.02,1.0,1.25,.12,4,.35,1.4,46]]},

 head:{T:2.95,D:1.0,warp:[[0,1],[.5,.75],[.95,.9],[1.1,.13],[1.28,.16],[1.5,.6],[1.9,.55],[2.4,.8],[2.95,1]],
  K:(t,c)=>({p:tk(t,[[0,[-.42,1.1,.15]],[.6,[-.5,1.3,-.02]],[.98,[-.44,1.62,-.14]],[1.08,[-.4,1.16,.26],'i'],[1.16,[-.12,.98,.44],'l'],[1.24,[.22,.98,.34],'l'],[1.42,[.36,1.06,.12],'o'],[1.9,[-.1,1.02,.3]],[2.95,[-.42,1.05,.2]]]),d:tk(t,[[0,[-.1,-.5,.8]],[.6,[-.5,.3,-.5]],[.98,[-.5,.62,-.6]],[1.08,[-.92,-.04,.36],'i'],[1.16,[-.15,-.1,.98],'l'],[1.24,[.82,-.1,.56],'l'],[1.42,[.86,-.05,-.5],'o'],[1.9,[-.35,-.6,.72]],[2.95,[-.2,-.7,.68]]]),x:t<1.5?[1,0,.2]:[0,1,.3],l:tk(t,[[0,1],[2.6,1],[2.9,0]]),
    lh:c.top?t<1.32?c.top:tk(t,[[1.32,c.top0||c.top],[1.92,[.44,1.9,.42]],[2.35,[.43,1.93,.42]],[2.6,[.6,1.5,.45],'i'],[2.95,[.4,1.1,.2]]]):[.1,1.45,.6],lw:tk(t,[[0,0],[.14,1],[2.65,1],[2.92,0]]),fist:t<.18?.15:t<2.42?.68:.2,
    bo:tk(t,[[0,B(0)],[.25,B(-.35,.1,0,.05)],[.55,B(-.25,.3,0,.14)],[.98,B(-.7,.12,.08,.1)],[1.16,B(0,.32,0,.2),'i'],[1.42,B(.35,.26,-.05,.18)],[1.92,B(.1,-.08,0,0)],[2.35,B(.1,-.1,0,0)],[2.95,B(0)]]),lun:tk(t,[[0,0],[.4,.6],[1.2,.95],[1.9,.5],[2.95,0]]),ff:0,hn:tk(t,[[0,0],[.5,.2],[1.3,.2],[1.9,-.28],[2.4,-.28],[2.8,0]]),ht:tk(t,[[1.4,0],[1.9,.2],[2.4,.2],[2.8,0]])}),
  V:(t,c)=>{const k=sm((t-.26)/.28);if(!c.free){c.cp={w:sm(t/.18),kneel:k,ax:[-.25+.1*k,-.25+.1*k],el:[-.5,-.5],az:[-.2,.2],tilt:.05+.32*k,hx:.12+.3*k,jaw:.55+.3*Math.sin(t*9),tz:.05*Math.sin(t*13)};c.near(.62,sm(t/.25))}
    const s=c.z.g.scale.x,h=boneAt(c.z,BONE.HEA,c.v1);if(!c.sev){h.y+=.21*s;c.top=c.toRoot(h)}},
  ev:[[.16,c=>{c.snd('hit',.3,.75);c.thud(.35,70)}],[.42,c=>{c.thud(.6,48);c.dust(c.z.g.position,5);c.roar(.24,1.3)}],[1.0,c=>c.snd('sword',.5,.8)],[1.155,c=>{c.top0=c.top;c.kill();c.shake(.3);c.snd('sword',.45,1.5);c.cutHead();c.stop(.05)}],[2.45,c=>{if(c.sev){c.sev.held=0;c.sev.v=c.R(1,0,.5,4.4,2.6);c.sev.w=[7,3,-6]}c.snd('sword',.12,.5)}]],
  cam:[[0,1.2,.95,.14,3.6,.5,1.45,44],[.62,.75,.55,.0,2.9,.4,1.52,42],[1.0,1.8,1.35,.04,2.9,.6,1.15,42],[1.42,.6,.15,-.14,2.6,.15,1.95,40],[2.42,.9,1.2,.16,4.2,.3,1.4,46]]},

 impale:{T:3.1,D:1.35,warp:[[0,1],[.3,.9],[.4,.16],[.55,.2],[.75,.7],[1.25,.6],[1.5,.5],[2.4,.62],[3.1,1]],
  K:(t,c)=>({p:tk(t,[[0,[-.2,1.15,.2]],[.28,[-.34,1.16,-.16]],[.41,[.0,1.24,.52],'i'],[.78,[0,1.2,.5]],[.92,[0,1.08,.46]],[1.34,[0,2.05,.2],'s'],[2.4,[0,2.08,.18]],[2.75,[-.12,1.3,.36],'i'],[3.1,[-.2,1.12,.3]]]),d:tk(t,[[0,[.1,.3,.9]],[.28,[.12,.04,1]],[.41,[0,.03,1],'i'],[.78,[0,.05,1]],[.92,[0,.16,1]],[1.12,[0,.75,.68]],[1.34,[0,1,.1]],[2.4,[0,1,.03]],[2.75,[.2,-.1,1],'i'],[3.1,[.15,.4,.8]]]),x:[1,0,0],l:1,lh:[.2,1.3,.4],lw:0,
    bo:tk(t,[[0,B(0)],[.28,B(-.75,.02,0,.12)],[.41,B(.12,.3,0,.22),'i'],[.78,B(0,.22,0,.2)],[.92,B(0,.3,0,.34)],[1.34,B(0,-.14,0,.1)],[2.4,B(0,-.12,0,.08)],[2.75,B(0,.2,0,.16),'i'],[3.1,B(0)]]),lun:tk(t,[[0,0],[.3,.5],[.41,1],[2.5,1.05],[3.1,0]]),ff:1,hn:tk(t,[[.8,0],[1.4,-.34],[2.4,-.34],[2.8,0]])}),
  V:(t,c)=>{if(!c.rag){c.cp={w:sm(t/.2),ax:[-1.2,-1.3],el:[-.7,-.6],az:[-.3,.3],tilt:-.1,hx:-.2,jaw:.7};c.near(1.12,sm(t/.38));return}c.skewer(tk(t,[[.41,c.sl],[.8,c.sl],[1.4,Math.min(c.sl,.86)],[2.4,.7]]));
    const b=cl((t-1.75)/.8);c.z.b.burn=b;if(b>.02&&b<.98)c.ash(b,3)},
  ev:[[.26,c=>c.snd('sword',.5,.75)],[.385,c=>{c.kill();c.limp();c.stab(1.3);c.shake(.36)}],[.84,c=>{c.thud(.5,44);c.snd('roar',.32,.62)}],[1.34,c=>{c.thud(.9,36);c.shake(.3);c.ring(2.6);c.dust(c.h,8)}],[1.8,c=>{c.snd('rune',.4,.7);c.flash(26)}],[2.5,c=>{c.gone=1;c.shake(.2)}]],
  cam:[[0,1.5,1.25,.06,3.7,.5,1.4,44],[.5,.95,.75,-.05,2.2,.6,1.45,40],[.86,.95,.55,-.24,3.5,.4,2.0,48],[1.42,.75,-1.2,-.27,4.7,.2,2.75,52],[2.38,2.2,2.6,.14,4.6,.2,1.6,46]]},

 verdict:{T:2.8,D:1.25,warp:[[0,1.05],[.24,.35],[.36,.55],[.6,.9],[.86,.35],[1.02,.6],[1.12,.15],[1.3,.25],[1.7,.7],[2.8,1]],
  K:(t,c)=>({p:tk(t,[[0,[-.42,1.1,.15]],[.25,[-.5,1.12,-.05]],[.55,[-.4,1.25,.1]],[.86,[-.02,2.0,.34]],[1.02,[0,2.02,.36]],[1.13,[0,1.0,.52],'i'],[1.75,[0,1.0,.52]],[2.05,[0,1.5,.46]],[2.8,[-.42,1.05,.2]]]),d:tk(t,[[0,[-.1,-.5,.8]],[.25,[-.35,-.5,-.75]],[.55,[-.4,-.8,-.4]],[.86,[0,-1,.18]],[1.02,[0,-1,.12]],[1.13,[0,-1,.0]],[2.05,[0,-1,.04]],[2.8,[-.2,-.7,.68]]]),x:[1,0,0],l:tk(t,[[0,0],[.5,0],[.8,1],[2.3,1],[2.7,0]]),
    bo:tk(t,[[0,B(0)],[.18,B(-.2,-.08,0,.06)],[.28,B(.15,-.34,0,.04),'i'],[.5,B(0,.1,0,.06)],[.62,B(0,.28,0,.34)],[.9,B(0,-.22,0,0)],[1.02,B(0,-.26,0,0)],[1.13,B(0,.42,0,.42),'i'],[1.75,B(0,.4,0,.4)],[2.1,B(0,.08,0,.05)],[2.8,B(0)]]),up:t>.62&&t<1.12?Math.sin(cl((t-.62)/.5)*PI)*.95:0,lun:tk(t,[[0,0],[.3,.3],[.62,.4],[1.0,.4],[1.13,.9],[1.75,.9],[2.2,.3],[2.8,0]]),ff:0,kick:t<.62?tk(t,[[0,[0,-.12,0,0]],[.17,[1,-.1,.62,.26]],[.28,[1,-.06,.92,.86],'i'],[.4,[1,-.06,.7,.6]],[.6,[0,-.12,0,-.1]]]):null,hn:tk(t,[[.5,0],[.9,.3],[1.75,.3],[2.3,0]])}),
  V:(t,c)=>{if(!c.rag){c.cp={w:sm(t/.18),ax:[-1.0,-1.1],el:[-.6,-.6],az:[-.2,.2],tilt:.06,hx:-.1,jaw:.7};c.near(1.12,sm(t/.26));return}const r=c.z.b.rag;if(t>.62&&!c.nail&&r.P){const q=r.P[1];c.go(q[0]-c.sf*.62,q[2]-c.cf*.62,sm((t-.62)/.42))}},
  ev:[[.15,c=>c.snd('sword',.2,.55)],[.275,c=>{c.limp(c.R(0,0,1),7.2,2.2);c.thud(.95,46);c.snd('hit',.5,.7);c.shake(.4);c.dust(c.chest(),5);c.ring(1.4,c.chest())}],[.62,c=>{c.snd('roar',.26,.7);c.dust(c.h,5)}],[1.0,c=>c.snd('sword',.6,.6)],[1.12,c=>{c.kill();c.pinDown();c.stab(.4);c.shake(.55);c.thud(1,36);c.snd('cannon',.26,.7);c.ring(3.2);c.dust(c.chest(),10)}],[1.8,c=>c.snd('sword',.25,.8)],[1.86,c=>c.letGo()]],
  cam:[[0,1.45,1.3,.02,3.4,.5,1.4,42],[.42,.8,.5,-.12,4.4,.35,1.3,46],[.84,-.35,-.1,-.22,3.6,.1,2.4,46],[1.06,1.1,.7,.05,2.7,.4,1.0,42],[1.66,.6,.35,-.05,2.6,.05,1.6,40],[2.2,1.4,1.7,.16,4.4,.1,1.3,46]]},

 blind:{T:2.5,D:1.35,warp:[[0,1.1],[.3,.7],[.44,.8],[.52,.14],[.7,.2],[1.25,.6],[1.7,.8],[2.5,1]],
  K:(t,c)=>({p:tk(t,[[0,[-.36,1.1,.3]],[.3,[-.4,1.15,.26]],[.42,[-.36,1.16,.16]],[.53,[-.32,1.18,-.3],'i'],[1.3,[-.32,1.19,-.3]],[1.5,[-.36,1.14,.2]],[1.8,[-.5,1.06,.14]],[2.5,[-.42,1.05,.2]]]),d:tk(t,[[0,[-.1,.5,.8]],[.18,[-.5,-.5,.5]],[.32,[-.1,-.35,-.9]],[.42,[.08,.0,-1]],[.53,[.14,.07,-1],'i'],[1.3,[.14,.07,-1]],[1.5,[.1,.02,-1]],[1.68,[-.7,-.5,-.4]],[1.8,[-.75,-.55,.3]],[2.5,[-.2,-.6,.76]]]),x:[0,1,0],l:tk(t,[[0,1],[.2,0]]),
    bo:tk(t,[[0,B(0)],[.42,B(.25,.05,0,.08)],[.53,B(-.4,.12,.04,.16),'i'],[1.3,B(-.38,.1,.04,.14)],[1.5,B(.1,.02,0,.04)],[2.5,B(0)]]),lun:tk(t,[[0,0],[.3,.3],[.53,.85],[1.3,.8],[1.8,.3],[2.5,0]]),ff:0,hn:tk(t,[[.3,0],[.6,.16],[1.3,.16],[1.7,0]]),ht:tk(t,[[.55,0],[1,-.35],[1.35,-.35],[1.7,0]])}),
  V:(t,c)=>{c.turn(PI*sm(t/.36));if(c.free)return;const h=sm((t-.5)/.12),k=sm((t-1.45)/.3);c.cp={w:sm(t/.15),ax:[-2.1+1.5*h,-2.2+1.6*h],el:[-.6,-.6],az:[-.15,.15],tilt:-.12+.6*h,hx:-.35+.75*h,jaw:1.05-.4*h,kneel:k,grab:t>.52&&t<1.45?c.wound:null,gw:h*(1-sm((t-1.25)/.2))};c.near(1.02,sm(t/.5),-.16)},
  ev:[[.1,c=>c.roar(.34,1.15)],[.42,c=>c.snd('sword',.5,.9)],[.515,c=>{c.kill();c.stab(1.15);c.shake(.3)}],[1.36,c=>c.snd('sword',.35,1.1)],[1.68,c=>{c.snd('sword',.3,.7);c.thud(.4,56)}],[1.85,c=>c.drop(c.R(0,0,1),.9,.1)]],
  cam:[[0,.7,.95,.1,3.8,.4,1.6,46],[.4,2.5,2.3,.02,2.5,.3,1.75,38],[1.0,1.75,1.5,-.06,2.9,.5,1.5,42],[1.5,2.3,2.1,-.04,4.1,.4,1.25,44]]},

 giant:{T:3.0,D:1.7,big:1,warp:[[0,1],[.13,.3],[.3,.8],[.6,.8],[.85,.32],[1.0,.6],[1.08,.14],[1.35,.25],[1.7,.7],[3,1]],
  K:(t,c)=>({p:tk(t,[[0,[-.4,1.0,-.05]],[.06,[-.42,.9,.1]],[.14,[0,.8,.55],'i'],[.24,[.4,.85,.2]],[.5,[-.2,1.3,.3]],[.84,[0,2.04,.26]],[1.0,[0,2.04,.28]],[1.09,[0,1.16,.5],'i'],[1.75,[0,1.14,.5]],[2.4,[0,1.2,.46]],[3,[-.42,1.05,.2]]]),d:tk(t,[[0,[-.7,-.2,-.6]],[.06,[-.9,-.2,.3]],[.14,[0,-.15,1],'i'],[.24,[.9,-.1,.1]],[.42,[.5,.2,.7]],[.56,[-.6,-.3,.5]],[.84,[0,-1,.25]],[1.0,[0,-1,.2]],[1.09,[0,-.96,.28]],[2.4,[0,-1,.1]],[3,[-.2,-.7,.68]]]),x:[1,0,0],l:tk(t,[[0,1],[2.6,1],[2.9,0]]),
    bo:tk(t,[[0,B(-.7,.1,0,.2)],[.14,B(0,.32,0,.32),'i'],[.24,B(.6,.25,0,.3)],[.5,B(0,.25,0,.34)],[.84,B(0,-.26,0,0)],[1.0,B(0,-.3,0,0)],[1.09,B(0,.4,0,.1),'i'],[1.75,B(0,.36,0,.12)],[2.4,B(0,.3,0,.3)],[3,B(0)]]),up:c.up(t),lun:tk(t,[[0,.4],[.14,1],[.5,.4],[2.2,.5],[2.5,.8],[3,0]]),ff:1,hn:tk(t,[[.8,0],[1.1,.3],[2.2,.3],[2.8,0]])}),
  V:(t,c)=>{const k=sm((t-.13)/.34),q=sm((t-1.06)/.16),s=c.s;if(!c.rag){c.cp={w:sm(t/.12),kneel:k,ax:[-.5-.5*k+1.1*q,-.4+.75*q],el:[-.9+.5*q,-.8+.5*q],az:[-.35-.5*q,.35+.55*q],tilt:.12*k-.34*q,hx:.1*k-.5*q,jaw:.5+.6*q};c.near(.62+.62*s,sm(t/.12));if(t>.5)c.go(c.vp.x-c.sf*.44*s,c.vp.z-c.cf*.44*s,sm((t-.5)/.5))}else{const P=c.z.b.rag.P;if(P)c.go(P[1][0]-c.sf*(.2+.36*s),P[1][2]-c.cf*(.2+.36*s),.12)}},
  ev:[[.12,c=>{c.snd('sword',.5,.6);c.snd('hit',.4,.6);c.shake(.3);c.spark(c.toWorld(0,.6,1.0),20)}],[.42,c=>{c.thud(1,34);c.shake(.45);c.dust(c.z.g.position,10);c.roar(.5,.6)}],[.56,c=>{c.snd('roar',.24,.8);c.dust(c.h,5)}],[1.0,c=>c.snd('sword',.6,.55)],[1.075,c=>{c.kill();c.stab(.5,1);c.shake(.6);c.thud(1,34);c.snd('cannon',.26,.6)}],[1.72,c=>{c.limp(c.R(0,0,1),1.6,.2);c.riding=1;c.roar(.35,.5)}],[2.25,c=>{c.thud(1,30);c.shake(.55);c.dust(c.chest(),14);c.ring(4)}]],
  cam:[[0,1.35,1.15,.05,5.2,.5,1.5,46],[.5,.95,.6,-.2,6.4,.4,2.2,50],[.98,1.0,.55,.12,3.9,.35,3.0,44],[1.5,.75,.95,.05,7.2,.5,1.9,48]]},

 whirl:{T:1.95,D:0,all:1,warp:[[0,1],[.3,.45],[.42,.38],[.8,.42],[1.1,.8],[1.2,.3],[1.45,.6],[1.95,1]],
  K:(t,c)=>({spin:1,p:tk(t,[[0,[-.46,1.24,.02]],[.34,[-.42,1.18,.3]],[1.16,[-.4,1.14,.42]],[1.6,[-.44,1.1,.3]],[1.95,[-.3,1.12,.4]]]),d:tk(t,[[0,[-.6,.3,-.7]],[.34,[-.88,.0,-.1]],[.5,[-.86,-.05,.5]],[1.16,[-.86,-.04,.5]],[1.6,[-.92,-.12,.2]],[1.95,[-.2,.4,.85]]]),x:[0,-.1,1],l:tk(t,[[0,1],[1.0,1],[1.2,0],[1.95,0]]),bo:[c.Y(t),tk(t,[[0,0],[.3,.14],[1.2,.2],[1.6,.16],[1.95,0]]),tk(t,[[0,0],[.4,.1],[.8,-.09],[1.2,.05],[1.95,0]]),tk(t,[[0,0],[.3,.22],[1.2,.36],[1.6,.3],[1.95,0]])],lun:tk(t,[[0,0],[.3,.5],[1.2,1],[1.6,.9],[1.95,0]]),ff:1,lh:[.7,1.3,-.2],lw:0}),
  V:(t,c)=>c.sweep(t),
  ev:[[.05,c=>{c.snd('rune',.4,.6);c.flash(18)}],[.3,c=>{c.title();c.snd('sword',.7,.6);c.snd('roar',.34,.7)}],[.68,c=>c.snd('sword',.6,.75)],[1.12,c=>{c.snd('cannon',.3,.6);c.thud(1,34);c.shake(.5);c.ring(5.6);c.ring(3.4);c.dust(c.h,14)}]],
  cam:[[0,.5,.2,.34,5.4,0,1.3,46],[.3,.6,-1.5,.62,6.4,0,1.0,52],[1.04,-1.9,-2.5,.3,6.6,0,1.1,48]]}};

export function makeFinish(X){const {S,hero,king,cam,zombies,settings}=X;let c=null,cool=6,last=null,blend=0,bags={},firstTip=0;const c0={p:V(),q:new THREE.Quaternion(),f:60},bars=document.createElement('div');bars.id='cinebars';bars.innerHTML='<i></i><i><b></b><em></em></i>';document.body.appendChild(bars);
 const cap=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.07,14,8),new THREE.MeshStandardMaterial({color:0x1a0605,roughness:.7,emissive:0xff4a12,emissiveIntensity:.9}));m.scale.y=.35;m.visible=false;m.castShadow=false;X.scene.add(m);return m});
 const small=['throat','head','impale','verdict','blind'],KIND={hound:['impale','verdict'],skel:['throat','head'],shield:['throat','head','impale','verdict']};
 // which scenes suit this enemy
 const fit=z=>{const n=z.type;if(z.cine||z.alt||z.hide||z.born<1||n==='blob'||n==='blobs'||n==='ghost'||n==='bomber'||n==='flyer'||z.tt==='stump'||!z.b||!z.b.M)return null;return z.g.scale.x>1.4?['giant']:KIND[n]||small};
 const pick=l=>{const key=l.join();let b=bags[key];if(!b||!b.length)b=bags[key]=l.slice().sort(()=>Math.random()-.5);if(b.length>1&&b[0]===last)b.push(b.shift());return b.shift()};
 const mode=()=>settings.cine??0; // 0 often, 1 seldom, 2 never
 const can=()=>!c&&!X.net()&&mode()<2&&S.started&&!S.over&&!S.room&&!S.aim&&!S.sit&&S.down<=0&&!S.nuke&&!S.swim&&!S.air&&!S.tut&&!S.map&&S.build<0&&(S.isle||hero.position.y<.8);
 const v4=V(),q0=new THREE.Quaternion(),im=new THREE.Matrix4();
 function start(kind,z,dmg){if(c)return false;const D=SC[kind],h=hero.position,f=z?Math.atan2(z.g.position.x-h.x,z.g.position.z-h.z):hero.rotation.y;last=kind;
  c={kind,D,z,t:0,real:0,f,f0:hero.rotation.y,s:z?z.g.scale.x:1,h,h0:h.clone(),hp:S.hp,n:0,sh:-1,dmg,v1:V(),v2:V(),vp:z?z.g.position.clone():h.clone(),v00:z?z.g.position.clone():null,gy:z?z.g.position.y-h.y:0,look:V(),wrist:V(),wound:V(),K:null,sd:Math.random()*9,mir:1,base:V(),
   get sf(){return Math.sin(c.f)},get cf(){return Math.cos(c.f)},
   // directions and places round the king as he stood at the start
   R:(x,y,w,k=1,up=0)=>[(w*c.sf+x*c.cf)*k,y*k+up,(w*c.cf-x*c.sf)*k],toWorld:(x,y,w)=>V(h.x+(w*c.sf+x*c.cf)*1.2,h.y+y*1.2,h.z+(w*c.cf-x*c.sf)*1.2),toRoot:p=>{const a=hero.rotation.y,x=p.x-h.x,w=p.z-h.z;return[(x*Math.cos(a)-w*Math.sin(a))/1.2,(p.y-h.y)/1.2,(x*Math.sin(a)+w*Math.cos(a))/1.2]},
   snd:(n,v,r)=>X.sfx(n,v,r,.05),thud:X.thud,shake:v=>S.shake=Math.max(S.shake,v),stop:v=>c.pause=v,roar:(v,r)=>X.sfx(z.type==='hound'?'horde':'roar',v,r,.3),chest:()=>z?boneAt(z,BONE.CHE,V()):h.clone().setY(h.y+1.4),
   spark:(p,n)=>X.FX.sparks(p,n,[2.8,1.1,.3],5,.09,.6),flash:v=>X.flashAt(c.chest(),v,0xff6a2a),ring:(r,p)=>X.ringAt(p||V(h.x,h.y+.05,h.z),r,0xff5a2a,.45),
   dust:(p,n)=>{for(let i=0;i<n;i++){const a=i/n*6.283;X.fx.push({o:X.puff(V(p.x+Math.sin(a)*.6,p.y+.15,p.z+Math.cos(a)*.6),i%4?0x8a7a68:0xff7a30,rnd(.7,1.2),i%4?.34:.6,!(i%4)),t:rnd(.4,.8),s:1.8,mat:1})}},
   // the blow that ends it: sparks and embers out of the wound, no blood
   stab:(y,big)=>{const p=c.chest();X.FX.sparks(p,big?46:30,[3,1.2,.3],big?8:6,.1,.7);for(let i=0;i<(big?26:16);i++){const d=i%3;X.fx.push({o:X.puff(p.clone(),d?0xff6a22:0x140a08,d?rnd(.03,.09):rnd(.1,.22),d?.95:.55,!!d),t:rnd(.4,1),s:d?-.3:.8,mat:1,v:V(rnd(-2.2,2.2),rnd(-.4,2.6),rnd(-2.2,2.2))})}X.flashAt(p,big?30:16,0xff5a22);c.thud(.85,44);c.snd('hit',.5,.62);X.smoke(settings.gfx?6:2);c.hot=1},
   ash:(b,n)=>{const r=z.b.rag;for(let i=0;i<n;i++)if(Math.random()<.6){const P=r&&r.P?r.P[Math.floor(Math.random()*r.P.length)]:c.chest().toArray(),d=Math.random()<.55;X.fx.push({o:X.puff(V(P[0]+rnd(-.12,.12),P[1]+rnd(-.1,.1),P[2]+rnd(-.12,.12)),d?0xff7a2a:0x18100e,d?rnd(.05,.12):rnd(.12,.26),d?.95:.5,d),t:rnd(.5,1.1),s:d?-.3:.6,mat:1,v:V(rnd(-.5,.5),d?rnd(.3,1.6):rnd(-1.4,-.3),rnd(-.5,.5))})}},
   kill:()=>{if(c.dead)return;c.dead=1;z.cineKill=1;const hp=S.hp;z.hp=0;X.kill(z,'star');z.cineKill=0;z.bar.visible=false;S.hp=Math.min(X.maxHp(),Math.max(hp,S.hp)+X.maxHp()*.08);c.hp=S.hp;S.chainT=1.2;S.flk=false;c.title()},
   title:()=>{bars.querySelector('b').textContent=NAMES[kind];bars.classList.add('t')},
   // the enemy stands w metres before the king
   near:(w,k,x=0)=>{const p=z.g.position,q=V(c.h0.x+(w*c.sf+x*c.cf),0,c.h0.z+(w*c.cf-x*c.sf));p.x=c.v00.x+(q.x-c.v00.x)*k;p.z=c.v00.z+(q.z-c.v00.z)*k;p.y=X.ground(p.x,p.z);z.g.rotation.y+=wrap(c.f+PI-z.g.rotation.y)*Math.min(1,k*1.2);c.vp.copy(p)},
   // hangs by the neck from the left hand
   hold:()=>{const p=z.g.position,k=c.toHand,lift=sm((c.t-.18)/.12);z.g.rotation.y+=wrap(c.f+PI-z.g.rotation.y)*k;c.after=()=>{boneAt(z,BONE.NEC,c.v1);const q=king.armL.hand.localToWorld(c.v2.copy(king.armL.palm));q.x+=c.sf*.055;q.z+=c.cf*.055;const g=X.ground(q.x,q.z);p.x+=(q.x-c.v1.x)*k;p.z+=(q.z-c.v1.z)*k;p.y=Math.max(g,p.y+(q.y-c.v1.y))*lift+g*(1-lift);rebake(z);king.armL.hand.getWorldPosition(c.wrist);c.wrist.x-=c.sf*.05;c.wrist.z-=c.cf*.05;c.vp.copy(p)}},
   go:(x,w,k)=>{const b=c.goA||(c.goA=h.clone());if(k<.13&&c.riding){h.x+=(x-h.x)*k;h.z+=(w-h.z)*k;return}h.x=b.x+(x-b.x)*k;h.z=b.z+(w-b.z)*k},
   turn:a=>{hero.rotation.y=c.f+a},
   limp:(d=[0,0,0],v=0,up=0)=>{fall(z,d[0]*v,up,d[2]*v);z.fell=1;c.rag=z.b.rag;c.cp=null;c.after=null;if(c.rag.P){const M=king.sword.localToWorld(V(0,.3,0)),b=king.sword.localToWorld(V(0,1.3,0)).sub(M).normalize(),p=c.rag.P;c.sl=cl(.3+V((p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2,(p[0][2]+p[1][2])/2).sub(M).dot(b)/1.2,.75,1.18)}},
   // run through: the trunk sits on the blade, everything else hangs
   skewer:s=>{c.after=()=>{const r=z.b.rag;if(!r||!r.P)return;const sw=king.sword,a=sw.localToWorld(V(0,s,0)),b=sw.localToWorld(V(0,s+.2,0)).sub(a).normalize(),rt=V(c.cf,0,-c.sf),u=z.type==='hound'?rt:V().crossVectors(b,rt).normalize(),L=r.L[0]*.98;if(z.type!=='hound'&&u.dot(V(-c.sf,1.2,-c.cf))<0)u.negate();const w=z.type==='hound'?.5:.42;r.pin=[{i:0,p:[a.x-u.x*L*w,a.y-u.y*L*w,a.z-u.z*L*w]},{i:1,p:[a.x+u.x*L*(1-w),a.y+u.y*L*(1-w),a.z+u.z*L*(1-w)]}];if(!c.fix){c.fix=1;c.p0=[r.P[0].slice(),r.P[1].slice()]}const k=sm((c.t-.385)/.1);r.pin.forEach((q,i)=>q.p=q.p.map((x,j)=>c.p0[i][j]+(x-c.p0[i][j])*k));lie(z,c.dt)}},
   pinDown:()=>{const r=z.b.rag;c.nail=1;if(!r.P)return;const q=r.P[1];q[1]=X.ground(q[0],q[2])+.16;r.pin=[{i:1,p:q.slice()}];for(const i of[5,8,11,14,2])r.O[i][1]=r.P[i][1]-rnd(1.6,3.4)*(r.pd||.016);r.rest=0},
   letGo:()=>{const r=z.b.rag;if(r)r.pin=null},
   drop:(d,v,up)=>{if(!c.rag){fall(z,0,0,0);z.fell=1;c.rag=z.b.rag}c.free=1;c.cp=null;c.after=null;throwBody(z,d[0]*v,up,d[2]*v,.5)},
   cutHead:()=>{const w=z.b.k.n;c.cp=null;c.after=null;c.free=1;fall(z,-c.cf*.5,.1,c.sf*.5);z.fell=1;c.rag=z.b.rag;if(!c.rag.P)return;c.sev=sever(z,[0,0,0]);c.sev.held=1;z.b.burn=2;c.sq=c.sev.q.slice();cap[0].visible=cap[1].visible=true;X.FX.sparks(c.chest(),26,[3,1.1,.25],5,.09,.6);X.flashAt(c.chest(),18,0xff5a22);c.snd('hit',.45,.8);c.after=()=>{lie(z,c.dt)}},
   up:t=>{const H=(z.type==='boss'||z.chief?.92:.8)*c.s/1.2;if(t<.5)return 0;if(t<1.0)return tk(t,[[.5,0],[.84,H+.62,'o'],[1.0,H+.5]]);if(t<1.72)return tk(t,[[1.0,H+.5],[1.09,H,'i'],[1.72,H]]);const P=z.b.rag&&z.b.rag.P;return tk(t,[[1.72,H],[2.25,.12,'i'],[2.5,0]])},
   Y:t=>tk(t,[[0,0],[.3,-1.05],[.42,-.7,'i'],[1.02,12.0,'l'],[1.2,12.75,'o'],[1.6,12.9],[1.95,12.566]]),
   sweep:t=>{const y=c.Y(t),az=c.f+y-.95;if(!c.ls)c.ls=[];if(t<.36||t>1.2)return;for(const q of X.foes(4.3))if(!q.cine){const p=q.g.position,a=Math.atan2(p.x-h.x,p.z-h.z);let e=c.ls.find(o=>o.z===q);if(!e){e={z:q,w:az+((a-az)%6.2832+6.2832)%6.2832};c.ls.push(e)}if(az>=e.w){e.w+=6.2832;const d=Math.hypot(p.x-h.x,p.z-h.z)||1;q.cineKill=1;X.damage(q,c.dmg,'star');q.cineKill=0;c.n++;const ch=q.g.position.clone();ch.y+=1.2*q.g.scale.x;X.FX.sparks(ch,14,[2.8,1.1,.3],6,.09,.5);c.snd('hit',.3,rnd(.7,1.1));c.shake(.2);if(q.dead){const k=7.5/q.T.size,ux=(p.x-h.x)/d,uz=(p.z-h.z)/d;q.kv=[(ux*.8+uz*.7)*k,(uz*.8-ux*.7)*k];q.hv=rnd(2.5,5);}else{q.stun=Math.max(q.stun,1.4);q.sst=q.stun}}}}};
  c.ny=1.5*c.s/1.2;c.top=null;if(z){z.cine=c;z.act=null;z.stun=0;z.hy=0;z.hv=0;z.bar.visible=false;c.top=c.toRoot(boneAt(z,BONE.HEA,V()).add(V(0,.2*c.s,0)))}
  c.dt=.002;S.cdt=.002;S.cine=c;S.slash=0;S.cut=false;S.want=false;S.dash=0;S.slamT=0;S.stop=0;S.pace=0;c0.p.copy(cam.position);c0.q.copy(cam.quaternion);c0.f=cam.fov;c.mir=side();document.body.classList.add('cine');bars.className='on';bars.querySelector('em').textContent=firstTip++<4?(X.touch()?'Рывок — пропустить':'Пробел — пропустить'):'';king.jolt=1;return true}
 // the freer side for the camera
 const jam=(a,d)=>{const L=c.look,x=Math.sin(a)*d,z=Math.cos(a)*d;if(X.post(L.x,L.z,x,z))return 1;for(const k of d>2?[.55,1]:[1]){v4.set(L.x+x*k,c.h.y,L.z+z*k);if(X.blocked(v4))return 1}return 0};
 function side(){c.look.copy(c.h);c.look.x+=c.sf*.6;c.look.z+=c.cf*.6;let l=0,r=0;for(const q of c.D.cam)for(const a of[q[1],q[2]])for(const d of[.6,1]){l+=jam(c.f+a,q[4]*d);r+=jam(c.f-a,q[4]*d)}return l===r?Math.random()<.5?1:-1:l<r?1:-1}
 function end(){if(!c)return;const z=c.z,q=c;if(z){if(!q.dead)q.kill();if(!z.fell&&!z.b.rag){fall(z,q.sf*2,.4,q.cf*2);z.fell=1}if(z.b.rag){z.b.rag.pin=null;if(z.b.rag.sev)z.b.rag.sev.held=0}if(q.gone)z.dead=99;z.cine=null;z.cp=null}
  if(q.D.all&&q.ls&&q.t<1.15)for(const o of X.foes(4.3))X.damage(o,q.dmg,'star');
  const b=X.rig.st.bo;b[0]=wrap(b[0]);cap[0].visible=cap[1].visible=false;S.cine=null;S.face=hero.rotation.y=wrap(hero.rotation.y);S.slashCd=.1;S.dashGap=.15;S.chainT=1.2;c=null;blend=1;c0.p.copy(cam.position);c0.q.copy(cam.quaternion);c0.f=cam.fov;cool=mode()?40:15;document.body.classList.remove('cine');bars.className=''}
 return{SC,get on(){return !!c},can,start,end,
  // a blow is about to land: is it worth a scene?
  offer(l,Q,dmg,all){if(!can())return null;const big=z=>z.type==='boss'||z.chief;for(const z of l){const k=fit(z);if(!k)continue;const n=dmg*(z.T.plate?.7:1);if(big(z)?z.hp>n+z.max*.06:z.hp>n)continue;if(big(z)||cool<=0&&(all<2||Math.random()<.6)||cool<=5&&all<2&&X.lastOne()){return start(pick(k),z,dmg)?z:null}}return null},
  offerWhirl(n,dmg){if(!can()||cool>0||n<4||Math.random()>.5)return false;return start('whirl',null,dmg*2.4)},
  // on demand: the weakest one close by
  mark(){if(!can()||cool>3)return null;let b=null,bd=9;for(const z of X.foes(3)){if(!fit(z))continue;const k=z.hp/z.max;if(z.type==='boss'||z.chief?k>.14:k>.45)continue;const d=z.g.position.distanceTo(hero.position);if(d<bd){bd=d;b=z}}return b},
  strike(){const z=this.mark();if(!z)return false;return start(pick(fit(z)),z,1)},
  hot(){return !!c&&(c.kind==='whirl'?c.t<1.3:c.rate<.42&&c.t<c.D.T*.75)},
  skip(){if(c&&c.t>.15)end()},abort(){if(c){const z=c.z;if(z){z.cine=null;z.cp=null}S.cine=null;c=null;document.body.classList.remove('cine');bars.className='';cap[0].visible=cap[1].visible=false}blend=0;cool=6},
  tickCool(dt){cool-=dt},set cool(v){cool=v},get cool(){return cool},
  // real seconds in, seconds of the scene out
  step(dt){if(!c)return dt;c.real+=dt;let w=tk(c.t,c.D.warp.map(q=>[q[0],q[1],'l']));if(c.pause>0){c.pause-=dt;w*=.08}c.rate=w;const d=Math.min(.034,dt*w*1.28);c.t+=d;c.dt=d;S.cdt=d;S.hp=Math.max(S.hp,c.hp);
   if(c.t>=c.D.T||c.real>9){end();return dt}
   const D=c.D,h=c.h;c.n1=c.n1||0;while(c&&c.n1<D.ev.length&&c.t>=D.ev[c.n1][0])D.ev[c.n1++][1](c);
   if(!c)return d;const k=sm(c.t/.16);if(c.kind!=='blind')hero.rotation.y=c.f0+wrap(c.f-c.f0)*k;
   if(c.z){const z=c.z;z.hit=0;if(c.t<.1&&!c.rag&&c.z.b.look)0;D.V(c.t,c);if(!c)return d}else D.V(c.t,c);
   // the others step back and wait
   for(const o of zombies)if(!o.dead&&!o.cine&&(c.kind!=='whirl')){const p=o.g.position,x=p.x-h.x,w=p.z-h.z,l=Math.hypot(x,w)||1,R=3.1+.5*o.g.scale.x;o.hitCd=Math.max(o.hitCd,.7);if(l<R&&!o.alt){const m=Math.min(R-l,dt*3.2);p.x+=x/l*m;p.z+=w/l*m}}
   const K=D.K(c.t,c);K.hn=K.hn||0;K.ht=K.ht||0;K.up=K.up||0;K.lw=K.lw||0;K.lun=K.lun||0;K.fist=K.fist??.6;K.in=cl(c.t/.15);if(c.K){K.on=c.K.on;K.p0=c.K.p0;K.q0=c.K.q0;K.b0=c.K.b0}c.K=K;return d},
  // the king has taken his pose: now the enemy in his hands
  after(){if(!c||!c.z||!c.K)return;const z=c.z,e=z.own[0].emissive,b=z.b;b.dt=c.dt;e.setHex(z.T.em||0);b.hit[0]=e.r*2.2+(c.hot>0?.4*c.hot:0);b.hit[1]=e.g*2.2+(c.hot>0?.09*c.hot:0);b.hit[2]=e.b*2.2;if(c.hot>0)c.hot-=c.dt*3;b.glow=c.dead?Math.max(0,b.glow-c.dt*1.4):1;z.ly=0;
   const tip=king.sword.localToWorld(c.v2.set(0,.62,0));c.wound.copy(tip);
   if(c.rag){if(c.after)c.after();else lie(z,c.dt);if(c.sev&&c.sev.held){const q=king.armL.hand.localToWorld(c.v1.copy(king.armL.palm)),s=c.s;c.sev.p[0]=q.x;c.sev.p[1]=q.y-.235*s;c.sev.p[2]=q.z;q0.set(...c.sq);const a=new THREE.Quaternion().setFromEuler(new THREE.Euler(.1*Math.sin(c.t*7),c.f+PI*.9,.12*Math.sin(c.t*5)));q0.slerp(a,sm((c.t-1.3)/.5));c.sev.q=q0.toArray()}
     if(c.sev){const P=c.rag.P,s=c.s;cap[0].position.set(...c.sev.p);cap[0].quaternion.set(...c.sev.q);cap[0].position.y-=.0*s;const n=boneAt(z,BONE.CHE,c.v1),m=c.v2.set(...P[2]).sub(n).normalize();cap[1].position.copy(n).addScaledVector(m,.245*s);cap[1].quaternion.setFromUnitVectors(V(0,1,0),m);for(const o of cap)o.scale.set(s*.95,s*.4,s*.95);if(c.t>2.2){z.b.burn=2+cl((c.t-2.2)/.9);c.ash(.5,2);if(c.t>2.55)cap[0].visible=cap[1].visible=false}if(Math.random()<.5)X.fx.push({o:X.puff(cap[Math.random()<.5?0:1].position.clone(),0xff7a2a,rnd(.04,.09),.95,true),t:rnd(.4,.8),s:-.2,mat:1,v:V(rnd(-.4,.4),rnd(.2,1.2),rnd(-.4,.4))})}}
   else{z.cp=c.cp;pose(z,c.dt,{});if(c.after)c.after()}
   if(c.dead&&!c.gone&&c.t<2&&Math.random()<.5&&c.kind!=='head'){X.fx.push({o:X.puff(c.chest(),Math.random()<.6?0xff7a2a:0x140c0a,rnd(.05,.14),.9,true),t:rnd(.4,.9),s:-.1,mat:1,v:V(rnd(-.7,.7),rnd(-.2,1.3),rnd(-.7,.7))})}},
  // the last word about the picture
  camera(dt){if(!c){if(blend>0){blend=Math.max(0,blend-dt*2.2);const k=sm(blend);cam.position.lerp(c0.p,k);cam.quaternion.slerp(c0.q,k);}return}
   const L=c.D.cam;let i=0;while(i<L.length-1&&c.t>=L[i+1][0])i++;const q=L[i],t1=i<L.length-1?L[i+1][0]:c.D.T,u=(c.t-q[0])/(t1-q[0]),cut=i!==c.sh;c.sh=i;const h=c.h,v=c.z?boneAt(c.z,BONE.CHE,c.v1):c.v1.copy(h),big=c.D.big?Math.max(1,c.s/1.9):1,m=q[5];
   const tx=h.x+(v.x-h.x)*m,tz=h.z+(v.z-h.z)*m,ty=h.y+q[6]*(c.D.big?c.s/2.25:1);if(cut)c.look.set(tx,ty,tz);else{const e=1-Math.exp(-dt*7);c.look.x+=(tx-c.look.x)*e;c.look.y+=(ty-c.look.y)*e;c.look.z+=(tz-c.look.z)*e}
   const a=c.f+(q[1]+(q[2]-q[1])*(u*.6+sm(u)*.4))*c.mir,el=q[3];let d=q[4]*big*(1-.07*u);const tall=cam.aspect<1?1.45:1;d*=tall;if(cut||c.dk===undefined){c.dk=1;while(c.dk>.45&&jam(a,d*Math.cos(el)*c.dk))c.dk-=.08}d*=c.dk;
   const x=c.look.x+Math.sin(a)*Math.cos(el)*d,z=c.look.z+Math.cos(a)*Math.cos(el)*d,y=Math.max(X.ground(x,z)+.28,c.look.y+Math.sin(el)*d),n=performance.now()/1000,sh=S.shake*S.shake*.35;cam.position.set(x+Math.sin(n*1.3)*.012+rnd(-sh,sh),y+Math.sin(n*1.7)*.012+rnd(-sh,sh),z);cam.lookAt(c.look);cam.rotateZ(Math.sin(n*.6)*.006+(c.kind==='whirl'?.05*c.mir:0));
   if(i===0&&c.t<.22){const k=sm(c.t/.22);cam.position.lerpVectors(c0.p,cam.position,k);const r=cam.quaternion.clone();cam.quaternion.copy(c0.q).slerp(r,k)}
   const F=q[7]-3*u;if(Math.abs(cam.fov-F)>.01){cam.fov=cut&&i?F:cam.fov+(F-cam.fov)*Math.min(1,dt*12);cam.updateProjectionMatrix()}hero.visible=true;X.gun.visible=false;S.back=c0.f},
 }}
