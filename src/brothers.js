// ===== the hands and feet of the three brothers: every move they make, as poses of the whole body through its own time.
// Lengths are in seconds, places in the measure of the body (he is about 1.9 high, x to the side of the heavy arm, z ahead). L says where the trunk is, R where the stone is
import * as THREE from 'three';
import {BONE} from './foes.js';
import {tk} from './finish.js';
const {sin,cos,PI,max,min,abs,hypot}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},lerp=(a,b,k)=>a+(b-a)*k,mix=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)],nz=v=>{const l=1/(hypot(...v)||1);return[v[0]*l,v[1]*l,v[2]*l]};
export {tk,sm,cl};
export const LOGL=7.6,LOGR=.45;
// how the trunk points: a to the side (+ the side of the heavy arm), up
const dir=(a,up)=>[sin(a)*cos(up),sin(up),cos(a)*cos(up)];
// both hands on the thick end, the rest ahead: g the place of the hands
const two=(g,a,up,off=.74)=>{const d=dir(a,up);return{c:[g[0]+d[0]*off,g[1]+d[1]*off,g[2]+d[2]*off],d,b:[g[0]+d[0]*.13,g[1]+d[1]*.13,g[2]+d[2]*.13],a:[g[0]-d[0]*.13,g[1]-d[1]*.13,g[2]-d[2]*.13],w:1}};
const B0=(o={})=>({w:1,ax:[-.35,-.35],ay:[0,0],az:[-.2,.2],el:[-.5,-.5],tilt:.2,ty:0,tz:0,hx:0,jaw:.2,y:0,...o});
// ---- the trunk under the arm: it lies on the hip side between the ribs and the arm, the hand holds it from below. It goes with the breast
const rot=(q,v)=>{const [a,b,c,w]=q,[x,y,z]=v,tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);return[x+w*tx+b*tz-c*ty,y+w*ty+c*tx-a*tz,z+w*tz+a*ty-b*tx]};
export function under(z,t,up=-.05){const b=z.b,J=b.k.J[BONE.CHE],P=b.P&&b.P[BONE.CHE],W=b.W&&b.W[BONE.CHE],r=LOGR/z.g.scale.x;let A=[.535,1.215,0],f=[0,0,1];if(P){const q=rot(W,[A[0]-J[0],A[1]-J[1],A[2]-J[2]]);A=[P[0]+q[0],P[1]+q[1],P[2]+q[2]];f=rot(W,f)}
 const d=nz([f[0]*.55-.05,f[1]*.18+up+.018*sin(t*2.1)*(z.b.go||0),max(.5,f[2])]);return{c:[A[0]+d[0]*.3,A[1]+d[1]*.3,A[2]+d[2]*.3],d,b:[A[0]+d[0]*.25-.03,A[1]+d[1]*.25-r-.035,A[2]+d[2]*.25],a:null,w:1}}
// ---- moves. T how long; at: the moment of the blow; K the body; L the trunk (weight is taken from in and out)
export const MOVE={
 // ---- all three
 // a foot as big as a barrel comes down
 stomp:{T:1.7,at:.86,K:t=>{const l=tk(t,[[0,0],[.62,1],[.74,1.02],[.86,0,'i']]),k=sm((t-.82)/.07)*(1-sm((t-1.1)/.5));return B0({ax:[-.5-.6*l,-.4-.5*l],az:[-.5*l-.1,.5*l+.1],el:[-.6,-.6],tilt:.2-.3*l+.32*k,tz:.16*l,hx:.35*l,jaw:.3+.6*l,y:-.03-.13*k,lift:[0,.36*l,.22*l]})}},
 // both fists from above
 pound:{T:2.3,at:.95,K:t=>{const u=tk(t,[[0,0],[.68,1],[.82,1.06],[.97,-.5,'i'],[1.6,-.45],[2.3,0]]),dn=sm((t-.88)/.08)*(1-sm((t-1.6)/.6));return B0({ax:[-.4-2.35*max(0,u)-.55*dn,-.4-2.35*max(0,u)-.55*dn],az:[-.12,.12],ay:[.2,-.2],el:[-.4-.6*max(0,u)+.2*dn,-.4-.6*max(0,u)+.2*dn],tilt:.2-.42*max(0,u)+.95*dn,hx:.3*max(0,u)-.4*dn,jaw:.3+.8*max(0,u),y:.02*max(0,u)-.24*dn})}},
 // a call to the others: the head goes back, the arm shows where
 call:{T:1.25,at:.5,K:t=>{const u=sm(t/.35)*(1-sm((t-.9)/.35)),q=sin(t*44)*.02*u;return B0({ax:[-.5-1.05*u,-.3-.2*u],ay:[.15*u,0],az:[-.2,.35*u+.2],el:[-.5+.42*u,-.6],tilt:.2-.42*u+q,hx:-.45*u,jaw:.15+1.05*u,ty:-.3*u})}},
 // he sinks on one knee and holds the wound; the others see it
 reel:{T:2.9,at:9,K:t=>{const u=sm(t/.35)*(1-sm((t-2.3)/.6)),b=sin(t*3.4)*.05;return B0({kneel:.95*u,ax:[-.75,-.4],ay:[.7*u,-.2],az:[.25*u-.1,.3],el:[-1.25*u-.3,-.5],tilt:.2+.4*u+b,tz:-.14*u,hx:.42*u+b,jaw:.6})}},
 // after a blow of all together they breathe: hands on the knees
 rest:{T:2.8,at:9,K:t=>{const u=sm(t/.4)*(1-sm((t-2.3)/.5)),b=sin(t*4.4)*.06*u;return B0({ax:[-.62*u-.2,-.62*u-.2],az:[-.24,.24],el:[-.42,-.42],tilt:.2+.52*u+b,hx:.1+.25*u-b,jaw:.3+.4*u+b*3,y:-.09*u+b*.25})}},
 flinch:{T:.5,at:9,K:t=>{const u=sm(t/.1)*(1-sm((t-.15)/.35));return B0({ax:[-.3-.5*u,-.3-.4*u],az:[-.2-.6*u,.2+.6*u],tilt:.2-.4*u,ty:.3*u,hx:-.4*u,jaw:.2+.8*u})}},
 // ---- the first: stones
 // out of the ground, over the head, away. As long as it hangs over him he is weak
 heave:{T:3.0,at:2.02,hold:[.62,2.0],K:t=>{const d=sm(t/.42)*(1-sm((t-.72)/.5)),u=sm((t-.8)/.5)*(1-sm((t-1.86)/.14)),f=sm((t-1.92)/.12)*(1-sm((t-2.35)/.6)),sh=t>.4&&t<.74?sin(t*60)*.03:sin(t*31)*.012*u;return B0({tilt:.2+.85*d-.3*u+.62*f+sh,tx:sh,y:-.3*d+.03*u-.08*f,hx:-.25*d+.2*u-.25*f,jaw:.25+.5*d+.7*f,ax:[-.5,-.5],el:[-.4,-.4],hold:f>.01||t>2.0?null:{w:max(d,sm((t-.7)/.2)*(t<2.02?1:0)),d:[0,1,0],...stoneHands(t)},...(t>2?{ax:[-1.7*f-.3,-1.9*f-.3],el:[-.2,-.15]}:{})})},R:t=>{const h=stoneHands(t);return[(h.a[0]+h.b[0])/2,(h.a[1]+h.b[1])/2+.06,(h.a[2]+h.b[2])/2]}},
 // three stones from the net, one after another, from the shoulder
 pelt:{T:2.9,at:9,shots:[.72,1.3,1.88],K:t=>{const q=[.72,1.3,1.88].map(s=>{const e=t-s;return e<-.42||e>.3?0:e<0?-sm((e+.42)/.3):1-sm(e/.3)}),n=q.find(x=>x)||0,b=n<0?-n:0,f=n>0?n:0;return B0({ax:[-.9,-1.0-1.1*b-1.1*f],ay:[0,-.35*b+.3*f],az:[-.2,.35*b+.1],el:[-.7,-.55-1.1*b+.35*f],ty:.75*b-.65*f,tilt:.14-.12*b+.36*f,hx:.05,jaw:.25+.5*f,step:.6*f,y:-.03})}},
 // a kick of earth and stones for whoever comes close
 kick:{T:1.5,at:.62,K:t=>{const b=sm(t/.4)*(1-sm((t-.5)/.12)),f=sm((t-.52)/.1)*(1-sm((t-.8)/.45));return B0({ax:[-.2+.7*f,-.6-.5*b],az:[-.55*f-.2,.5*f+.2],el:[-.6,-.6],tilt:.15+.12*b-.4*f,tz:-.1*f,hx:.2*f,jaw:.4+.4*f,lift:[1,.12*b+.5*f,-.45*b+.95*f]})}},
 // away with both feet, he does not like it close
 hop:{T:1.15,at:.8,K:t=>{const c=sm(t/.2)*(1-sm((t-.24)/.1)),a=sm((t-.24)/.12)*(1-sm((t-.72)/.1)),l=sm((t-.76)/.08)*(1-sm((t-.85)/.28));return B0({ax:[-.4-.9*a,-.4-.7*a],az:[-.2-.6*a,.2+.6*a],el:[-.7,-.7],tilt:.2+.28*c-.2*a+.35*l,y:-.2*c-.24*l,jaw:.4})}},
 // a boulder higher than himself, pushed downhill with the shoulder
 roll:{T:3.0,at:1.75,K:t=>{const d=sm(t/.5)*(1-sm((t-1.72)/.12)),p=sm((t-1.6)/.18)*(1-sm((t-2.1)/.7)),j=t<1.6?sin(t*26)*.025*d:0;return B0({ax:[-1.35*d-1.5*p-.3,-1.35*d-1.5*p-.3],az:[-.12,.12],el:[-.75*d-.05,-.75*d-.05],tilt:.2+.5*d+.35*p+j,y:-.12*d-.05*p,hx:-.35*d,jaw:.3+.6*p,step:.7*p})}},
 // ---- the second: the trunk
 // it goes back over the shoulder side and comes round, flat, at the height of a man
 sweep:{T:2.5,at:1.12,miss:1.35,K:t=>{const a=swA(t);return B0({ax:[-1,-1],el:[-.4,-.4],ty:a*.52,tilt:.3+.1*sm((t-.9)/.2),hx:-.1,jaw:.25+.8*sm((t-.6)/.4)*(1-sm((t-1.4)/.4)),y:-.1*sm(t/.6)*(1-sm((t-1.9)/.5)),step:.7*sm((t-.95)/.15)*(1-sm((t-1.8)/.5))})},L:t=>{const a=swA(t);return two([.1+.26*sin(a),1.04-.1*sm((t-.8)/.3)*(1-sm((t-1.5)/.4)),.16+.34*cos(a*.8)],a,-.04-.09*sm((t-.8)/.3)*(1-sm((t-1.5)/.5)))}},
 // over the head and down
 slam:{T:2.6,at:1.18,miss:1.3,K:t=>{const u=slU(t);return B0({ax:[-1.6,-1.6],el:[-.3,-.3],tilt:tk(t,[[0,.2],[.8,-.3],[1.02,-.34],[1.18,.78,'i'],[1.8,.74],[2.6,.2]]),hx:-.15,jaw:.3+.9*sm((t-.7)/.4)*(1-sm((t-1.5)/.4)),y:tk(t,[[0,0],[.9,.02],[1.18,-.24,'i'],[1.8,-.22],[2.6,0]]),step:.8*sm((t-1.02)/.15)*(1-sm((t-1.9)/.6))})},L:t=>{const u=slU(t);return two(mix([.1,.66,.6],[.08,1.72,.2],sm((u+.35)/2)),.02,u)}},
 // the end of it into the belly of one who stands too close
 butt:{T:1.35,at:.52,K:t=>{const b=sm(t/.34)*(1-sm((t-.42)/.09)),f=sm((t-.42)/.1)*(1-sm((t-.72)/.45));return B0({w:.75,ax:[-.2,-1],el:[-.7,-.5],ty:.45*b-.35*f,tilt:.2-.1*b+.4*f,jaw:.3+.6*f,step:.8*f-.3*b,y:-.05})},L:(t,z)=>{const b=sm(t/.34)*(1-sm((t-.42)/.09)),f=sm((t-.42)/.1)*(1-sm((t-.72)/.45)),l=under(z,t,-.1),k=-.42*b+.42*f;for(const q of['c','b'])l[q]=[l[q][0]+l.d[0]*k,l[q][1]+l.d[1]*k,l[q][2]+l.d[2]*k*.8];return l}},
 // head down and through everything: the first part he scrapes the ground
 ready:{T:1.15,at:9,K:t=>{const u=sm(t/.4),q=max(0,sin(t*9));return B0({w:.8,ax:[-.2+.5*u,-1],az:[-.45,.2],el:[-.8,-.5],tilt:.2+.32*u,hx:-.4*u,jaw:.3+.6*u,y:-.14*u,ty:-.12,lift:[0,.1*q*u,-.3*q*u]})}},
 // he struck past and the trunk is stuck: he pulls, his back is open
 stuck:{T:3.6,at:9,K:t=>{const q=max(0,sin(t*5.2)),u=1-sm((t-3.1)/.5);return B0({ax:[-1.4,-1.4],el:[-.2,-.2],tilt:.2+(.42-.55*q)*u,y:-.16*u-.05*q*u,hx:-.1-.2*q,jaw:.4+.4*q,step:.5*u,tz:.06*sin(t*5.2)*u})},L:t=>{const q=max(0,sin(t*5.2)),u=1-sm((t-3.1)/.5);return two(mix([.1,1.1,.4],[.1,.74+.09*q,.62-.12*q],u),.02+.02*sin(t*10)*u,lerp(0,-.36+.03*q,u))}},
 // a trunk across the way: nobody gets past him to the wounded
 guard:{T:5.5,at:9,K:t=>{const u=sm(t/.3)*(1-sm((t-5.1)/.4)),b=sin(t*2.6)*.03;return B0({ax:[-1.1,-1.1],el:[-.7,-.7],tilt:.2+.14*u+b,y:-.13*u,hx:-.08,jaw:.35})},L:t=>{const b=sin(t*2.6)*.02;return{c:[.1,1.12+b,.52],d:nz([1,.13,.06]),a:[-.33,1.05+b,.5],b:[.36,1.14+b,.54],w:1}}},
 // he waits for the stone of his brother and sends it on
 bat:{T:3.1,at:1.9,K:t=>{const a=batA(t);return B0({ax:[-1,-1],el:[-.4,-.4],ty:a*.52,tilt:.24,hx:-.12*sm(t/.5),jaw:.3+.7*sm((t-1.6)/.3)*(1-sm((t-2.2)/.5)),y:-.12*sm(t/.5)*(1-sm((t-2.4)/.6)),lift:[0,.2*sm((t-1.3)/.3)*(1-sm((t-1.66)/.12)),.1],step:.7*sm((t-1.7)/.15)*(1-sm((t-2.3)/.5))})},L:t=>{const a=batA(t);return two([.1+.26*sin(a),1.12+.22*sm(t/.5)*(1-sm((t-1.72)/.12)),.16+.34*cos(a*.8)],a,.5*sm(t/.5)*(1-sm((t-1.66)/.16))+.02)}},
 // the last one: round and round with the trunk stretched out
 whirl:{T:5.2,at:9,K:t=>{const u=sm((t-.9)/.4)*(1-sm((t-4.2)/.6));return B0({ax:[-1.2,-1.2],el:[-.2,-.2],tilt:.18-.2*u,ty:lerp(.7*sm(t/.7),.1,u),y:-.12*sm(t/.5)*(1-sm((t-4.4)/.6)),jaw:.3+.8*u,hx:-.2*u})},L:t=>{const u=sm((t-.9)/.4);return two([.1+.2*(1-u),1.02,.42],lerp(1.5*sm(t/.7),.1,u),-.05)}},
 pick:{T:1.5,at:.75,K:t=>{const u=sm(t/.5)*(1-sm((t-.8)/.6));return B0({ax:[-1*u-.3,-1.1*u-.3],el:[-.2,-.2],tilt:.2+.9*u,y:-.3*u,hx:-.2*u})}},
 // ---- the third: roots, spores, living water
 // the fists go into the ground and roots run to the hero
 roots:{T:2.8,at:1.0,K:t=>{const u=sm(t/.6)*(1-sm((t-.82)/.16)),d=sm((t-.86)/.12)*(1-sm((t-2.1)/.6)),q=d*sin(t*38)*.025;return B0({ax:[-2.5*u-1.25*d-.2,-2.5*u-1.25*d-.2],az:[-.1,.1],ay:[.2,-.2],el:[-.7*u-.05,-.7*u-.05],kneel:.8*d,tilt:.2-.25*u+.75*d+q,hx:.2*u-.5*d,jaw:.3+.7*d})}},
 // a handful of ripe spores, high over the head
 spore:{T:1.9,at:.95,K:t=>{const b=sm(t/.55)*(1-sm((t-.82)/.13)),f=sm((t-.84)/.12)*(1-sm((t-1.2)/.6));return B0({ax:[-.7-.5*f,-.5+1.1*b-1.9*f],az:[-.35,.35],el:[-.7,-.4-.3*b+.2*f],ty:.55*b-.5*f,tilt:.24+.18*b-.12*f,hx:-.3*f,jaw:.25+.6*f,y:-.12*b,step:.5*f})}},
 // he jumps up and comes down on his belly
 flop:{T:3.1,at:.98,K:t=>{const c=sm(t/.34)*(1-sm((t-.4)/.12)),a=sm((t-.42)/.15)*(1-sm((t-.9)/.08)),l=sm((t-.92)/.07)*(1-sm((t-2.1)/.9));return B0({ax:[-2.2*a-1.9*l-.3,-2.2*a-1.9*l-.3],az:[-.45*(a+l)-.1,.45*(a+l)+.1],el:[-.3,-.3],tilt:.2+.3*c+.35*a+1.12*l,y:-.22*c-.52*l,kneel:.0,hx:-.5*l-.3*a,jaw:.4+.7*a})}},
 // on his knees: the gourd in his hands, the light goes over
 mend:{T:5.4,at:9,K:t=>{const u=sm(t/.5)*(1-sm((t-4.9)/.5)),b=sin(t*2.3)*.05;return B0({kneel:u,ax:[-1.25*u-.2,-1.25*u-.2],ay:[.25,-.25],az:[.0,.0],el:[-.75,-.75],tilt:.2+.22*u+b,hx:.18*u-.3*max(0,b*4),jaw:.25+.3*abs(sin(t*5)),y:0})}},
 raise:{T:7,at:9,K:t=>{const u=sm(t/.5)*(1-sm((t-6.5)/.5)),q=sm((t-4.6)/1.6)*u,b=sin(t*(2.3+2*q))*.06;return B0({kneel:u,ax:[-1.2*u-1.3*q-.1,-1.2*u-1.3*q-.1],az:[-.15-.4*q,.15+.4*q],el:[-.5,-.5],tilt:.2+.35*u-.45*q+b,hx:.25*u-.7*q,jaw:.3+.6*q+.2*abs(sin(t*5))})}},
 // the gourd bursts in his face: he sits blind
 burst:{T:3.8,at:9,K:t=>{const u=sm(t/.2)*(1-sm((t-3.2)/.6)),q=sin(t*7)*.12;return B0({kneel:.95*u,ax:[-1.7*u+q*.3,-1.7*u-q*.3],ay:[.55,-.55],az:[.2,-.2],el:[-1.5*u,-1.5*u],tilt:.2+.15*u,ty:q*u,tz:q*.5*u,hx:.3*u,jaw:.9})}},
 // the stone comes down on his own head
 daze:{T:4.0,at:9,K:t=>{const u=sm(t/.18)*(1-sm((t-3.4)/.6)),a=t*2.6;return B0({ax:[-1.6*u*(1-sm((t-.9)/.4))-.2,-.25],az:[-.2,.3],el:[-1.3*u*(1-sm((t-.9)/.4))-.2,-.2],tilt:.3+.12*sin(a)*u,tx:.1*cos(a)*u,tz:.16*sin(a+1)*u,ty:.2*sin(a*.7)*u,hx:.35*u+.15*cos(a),jaw:.7,y:-.1*u})}},
 // up from the dead: hands, then a knee, then a roar
 rise:{T:2.8,at:2.0,K:t=>{const u=t/2.8,k=sm(u/.7),r=sm((u-.7)/.12)*(1-sm((u-.92)/.08));return u<.7?B0({kneel:1,ax:[-1.25-.6*(1-k),-1.2-.5*(1-k)],az:[-.15,.15],el:[-.5,-.5],tilt:.6+.6*(1-k),hx:.3,jaw:.3}):B0({ax:[-.7*r,-.7*r],az:[-1.15*r-.1,1.15*r+.1],el:[-.7,-.7],tilt:.2-.45*r,hx:-.6*r,jaw:.2+r})}}
};
function stoneHands(t){const d=sm(t/.42),u=sm((t-.78)/.5),f=sm((t-1.86)/.16),y=lerp(lerp(1.0,.34,d*(1-sm((t-.7)/.3))),1.98,u)-.1*f,z=lerp(lerp(.45,.62,d),.12,u)+.55*f,w=.24;return{a:[-w,y,z],b:[w,y,z]}}
function swA(t){return tk(t,[[0,.15],[.72,1.85],[.94,1.95],[1.3,-1.5,'i'],[1.7,-1.55],[2.5,.05]])}
function slU(t){return tk(t,[[0,0],[.82,1.7],[1.02,1.78],[1.18,-.36,'i'],[1.8,-.34],[2.6,0]])}
function batA(t){return tk(t,[[0,.15],[.55,1.75],[1.68,1.95],[2.0,-1.3,'i'],[2.4,-1.4],[3.1,.05]])}
// the deaths, each his own. t runs, true while it goes on
export const DEATH={
 // he looks at his heavy hand, goes back two steps and falls like a tower
 throw:{T:1.7,K:t=>{const u=sm(t/.5),b=sm((t-.9)/.8);return B0({ax:[-.4,-1.35*u*(1-b)-.3],ay:[0,-.3*u],az:[-.3-.7*b,.2+.7*b],el:[-.5,-.9*u*(1-b)-.2],tilt:.2-.12*u-.62*b,hx:.5*u*(1-b)-.5*b,jaw:.4+.5*b,y:-.04*b,lift:[t<.55?1:0,.12*abs(sin(t*6)),-.2]})},push:[-3.4,1.2],back:.85},
 // he leans on his trunk, slides down along it and rolls over to the side
 ram:{T:2.3,K:t=>{const u=sm(t/.5),k=sm((t-.8)/1.1);return B0({ax:[-.9,-1.3],el:[-.8,-.7],kneel:.95*k,tilt:.2+.25*u+.2*k,tz:-.1*u-.22*k,hx:.35*u+.25*k,jaw:.5,y:0})},L:t=>{const u=sm(t/.5),k=sm((t-.8)/1.1);return{c:[.34,1.02-.05*k,.5],d:nz([.08+.2*k,1,-.02]),a:[.18,lerp(1.25,.8,k),.42],b:[.36,lerp(1.42,.95,k),.42],w:u}},push:[1.2,.6],side:2.6},
 // the gourds go one by one, he swells, drops on his knees and falls on his face; mushrooms come up over him
 lift:{T:2.6,K:t=>{const u=sm(t/.3),k=sm((t-.5)/.5),q=sin(t*20)*.06*(1-k);return B0({kneel:k,ax:[-1.0*u*(1-k)-.2,-1.1*u*(1-k)-.2],ay:[.5,-.5],az:[.1,-.1],el:[-1.2*u*(1-k)-.2,-1.2*u*(1-k)-.2],tilt:.2+q+.15*k+.5*sm((t-1.9)/.7),hx:-.5*u*(1-k)+.4*k,tz:q,jaw:.95})},push:[2.2,.4],back:-1}
};
