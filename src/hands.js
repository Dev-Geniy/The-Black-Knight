// ===== bare hands: the king without his sword. Blows that never come twice in a row, a hold by the throat, what he tears and what he drinks.
// Every pose is told in places round the king: x to his left, y up, z ahead, his height is 2. kinganim.js puts the arms and legs there.
import * as THREE from 'three';
import {boneAt,BONE,fall,lie,throwBody} from './foes.js';
import {makeGore} from './gore.js';
const {sin,cos,PI,random,hypot,min,max,atan2,abs,sign,exp}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a)),pick=l=>l[Math.floor(random()*l.length)];
// ---- a pose as one row of numbers. R L: the fists, Rd Ld: where the thumbs point, Rp Lp: where the elbows look, bo: turn, lean, tilt, crouch,
// lun: how wide the step is, hn ht: nod and turn of the head, spin: the whole king turns, kick: [how much, x, y, z] of a foot, rw lw: how much the hands obey, fR fL: 1 a fist, .3 an open claw
const BASE={R:[-.2,1.44,.42],L:[.18,1.5,.54],Rd:[.45,.85,-.1],Ld:[-.45,.85,-.1],Rp:[-.75,-.75,-.2],Lp:[.75,-.75,-.2],bo:[-.3,.1,0,.05],kick:[0,0,.1,.2],up:0,lun:.45,hn:0,ht:0,spin:0,rw:1,lw:1,fR:1,fL:1,
 // how the one he holds hangs: rod: along the arm, feet away; chk: thrown down on his back; ovr: across both hands above the head
 rod:0,chk:0,ovr:0};
const KEYS=Object.keys(BASE),OFF={};let SZ=0;for(const k of KEYS){OFF[k]=SZ;SZ+=Array.isArray(BASE[k])?BASE[k].length:1}
const row=o=>{const r=new Array(SZ);for(const k of KEYS){const v=o[k]??BASE[k],i=OFF[k];if(Array.isArray(v))for(let j=0;j<v.length;j++)r[i+j]=v[j];else r[i]=v}return r};
const unrow=(r,o)=>{for(const k of KEYS){const i=OFF[k];if(Array.isArray(BASE[k])){const a=o[k]||(o[k]=[]);for(let j=0;j<BASE[k].length;j++)a[j]=r[i+j]}else o[k]=r[i]}return o};
// the same blow with the other hand
const SW={R:'L',L:'R',Rd:'Ld',Ld:'Rd',Rp:'Lp',Lp:'Rp',rw:'lw',lw:'rw',fR:'fL',fL:'fR'},flip=k=>{const o={};for(const q in{...BASE,...k}){const v=k[q]??BASE[q];if(SW[q])o[SW[q]]=Array.isArray(v)?[-v[0],v[1],v[2]]:v;else if(q==='bo')o.bo=[-v[0],v[1],-v[2],v[3]];else if(q==='kick')o.kick=[v[0],-v[1],v[2],v[3]];else o[q]=q==='ht'||q==='spin'?-v:v}return o};
// slopes at the keys: it runs through where the motion goes on and rests where it turns
function track(k){const t=k.map(q=>q[0]),f=k.map(q=>row(q[1])),m=f.map((v,i)=>v.map((x,c)=>{const a=f[i-1],b=f[i+1];if(!a||!b||(b[c]-x)*(x-a[c])<=0)return 0;const s=(b[c]-a[c])/(t[i+1]-t[i-1]),l=3*min(abs((b[c]-x)/(t[i+1]-t[i])),abs((x-a[c])/(t[i]-t[i-1])));return sign(s)*min(abs(s),l)}));return{t,f,m}}
function sample(T,u,o){const {t,f,m}=T;let i=0;while(i<t.length-2&&u>t[i+1])i++;const h=t[i+1]-t[i],k=cl((u-t[i])/h),k2=k*k,k3=k2*k,a=f[i],b=f[i+1],p=m[i],n=m[i+1];for(let c=0;c<SZ;c++)o[c]=(2*k3-3*k2+1)*a[c]+(k3-2*k2+k)*h*p[c]+(3*k2-2*k3)*b[c]+(k3-k2)*h*n[c];return o}
// ---- the blows. T: seconds, hit: when it lands, on: the fist that lands (R L K both), to: what it looks for, gap: how close he steps, pw: how hard, v: where the body is thrown [side, up, ahead]
const B={
 cross:{T:.5,hit:.47,on:'R',to:'head',gap:.98,pw:1,v:[.1,.15,1],ff:0,k:[[0,{}],[.24,{R:[-.36,1.42,.08],Rp:[-.8,-.5,-.5],L:[.17,1.5,.5],bo:[-.72,.03,.03,.09],lun:.4}],[.4,{R:[-.16,1.46,.66],Rd:[.9,.4,0],bo:[.2,.17,0,.13],lun:.85}],[.48,{R:[.02,1.42,1.06],Rd:[1,0,0],L:[.24,1.42,.3],bo:[.82,.28,-.02,.14],lun:1}],[.62,{R:[.03,1.4,1.0],Rd:[1,0,0],L:[.24,1.42,.3],bo:[.78,.26,-.02,.13],lun:1}],[1,{}]]},
 jab:{T:.38,hit:.46,on:'L',to:'head',gap:1.02,pw:.7,v:[0,.1,1],ff:0,k:[[0,{}],[.2,{L:[.28,1.46,.3],bo:[-.06,.05,.02,.07],lun:.4}],[.46,{L:[.0,1.44,1.08],Ld:[-1,.1,0],Lp:[.7,-.5,0],R:[-.18,1.46,.34],bo:[-.74,.2,.02,.1],lun:.95}],[.6,{L:[.02,1.44,1.0],Ld:[-1,.1,0],R:[-.18,1.46,.34],bo:[-.7,.19,.02,.1],lun:.9}],[1,{}]]},
 hook:{T:.56,hit:.5,on:'R',to:'head',gap:.9,pw:1.15,v:[1,.2,.55],ff:0,k:[[0,{}],[.28,{R:[-.66,1.36,.1],Rp:[-.8,.3,-.6],bo:[-.86,.06,.07,.12],lun:.5}],[.42,{R:[-.6,1.5,.6],Rp:[-1,.5,-.1],Rd:[.3,.95,0],bo:[-.1,.16,.03,.14],lun:.85}],[.51,{R:[-.04,1.47,.93],Rp:[-1,.55,.1],Rd:[.1,1,0],L:[.24,1.44,.26],bo:[.62,.2,-.06,.15],lun:1}],[.66,{R:[.44,1.42,.62],Rp:[-.9,.5,.4],Rd:[-.2,1,0],L:[.28,1.42,.22],bo:[1.05,.17,-.09,.13],lun:.95}],[1,{}]]},
 upper:{T:.58,hit:.5,on:'R',to:'head',gap:.84,pw:1.3,lift:1,v:[0,1,.35],ff:1,k:[[0,{}],[.3,{R:[-.3,.9,.12],Rd:[-.4,.8,.3],Rp:[-.6,-.6,-.6],L:[.2,1.4,.42],bo:[-.62,.4,.1,.34],lun:.6}],[.42,{R:[-.14,1.12,.58],Rd:[-1,.2,0],Rp:[-.4,-1,0],bo:[.1,.22,.04,.2],lun:.8}],[.5,{R:[.0,1.56,.74],Rd:[-1,0,.1],Rp:[-.2,-1,.1],L:[.28,1.3,.3],bo:[.5,-.02,-.04,.02],lun:.8,hn:-.1}],[.66,{R:[.06,2.12,.46],Rd:[-1,0,.2],Rp:[-.3,-.6,.6],L:[.36,1.2,.2],bo:[.8,-.24,-.1,-.05],lun:.6,hn:-.25}],[1,{}]]},
 body:{T:.52,hit:.5,on:'L',to:'belly',gap:.86,pw:1,v:[-.7,.1,.7],ff:0,k:[[0,{}],[.28,{L:[.5,1.02,.12],Lp:[.8,-.2,-.6],R:[-.2,1.22,.46],bo:[.62,.36,.12,.3],lun:.7}],[.5,{L:[.02,1.02,.88],Ld:[-.3,1,0],Lp:[1,-.1,0],R:[-.2,1.1,.52],bo:[-.5,.4,-.08,.34],lun:1}],[.64,{L:[-.16,1.06,.78],Ld:[-.2,1,0],Lp:[1,0,.2],R:[-.2,1.1,.5],bo:[-.74,.36,-.1,.3],lun:1}],[1,{}]]},
 elbow:{T:.5,hit:.5,on:'R',to:'head',near:1,gap:.72,pw:1.2,v:[.8,.15,.6],ff:1,k:[[0,{}],[.28,{R:[-.4,1.5,.22],Rp:[-1,.1,-.6],bo:[-.8,.02,.05,.08],lun:.5}],[.5,{R:[.1,1.52,.3],Rp:[-.25,.25,1],Rd:[0,.6,.8],L:[.24,1.4,.24],bo:[.86,.24,-.05,.14],lun:1}],[.66,{R:[.24,1.5,.2],Rp:[.3,.3,1],Rd:[0,.6,.8],L:[.26,1.4,.2],bo:[1.12,.2,-.07,.12],lun:.95}],[1,{}]]},
 head:{T:.54,hit:.54,on:'H',to:'head',near:1,gap:.72,pw:1.25,v:[0,.1,1],ff:0,k:[[0,{}],[.26,{R:[-.2,1.34,.72],L:[.2,1.34,.72],fR:.5,fL:.5,bo:[0,-.12,0,.02],hn:-.34,lun:.5}],[.42,{R:[-.2,1.32,.62],L:[.2,1.32,.62],fR:.7,fL:.7,bo:[0,-.24,0,0],hn:-.52,lun:.6}],[.54,{R:[-.24,1.2,.5],L:[.24,1.2,.5],bo:[0,.58,0,.14],hn:.62,lun:1}],[.68,{R:[-.26,1.2,.48],L:[.26,1.2,.48],bo:[0,.54,0,.13],hn:.55,lun:1}],[1,{}]]},
 kick:{T:.66,hit:.46,on:'K',to:'belly',gap:.98,pw:1.35,v:[0,.35,1.9],ff:0,k:[[0,{}],[.24,{kick:[1,-.1,.82,.24],R:[-.42,1.3,.2],L:[.3,1.46,.42],bo:[-.1,.04,.04,.1],lun:.2}],[.45,{kick:[1,-.03,.98,1.12],R:[-.62,1.26,.02],L:[.44,1.42,.36],bo:[.22,-.34,.05,.06],lun:.35,hn:.12}],[.58,{kick:[1,-.03,.96,1.06],R:[-.6,1.26,.04],L:[.44,1.42,.36],bo:[.22,-.3,.05,.06],lun:.35,hn:.12}],[.78,{kick:[.7,-.1,.5,.4],bo:[0,.04,0,.1],lun:.5}],[1,{}]]},
 back:{T:.7,hit:.52,on:'R',to:'head',all:1,gap:1,pw:1.3,v:[-1.2,.3,.6],ff:1,k:[[0,{}],[.2,{R:[.16,1.4,.3],Rp:[-.8,.1,.4],L:[.3,1.36,.3],bo:[.5,.14,0,.14],lun:.4,spin:.25}],[.38,{R:[.0,1.42,.42],Rp:[-.8,.2,.6],L:[.36,1.3,.1],bo:[.1,.12,.03,.16],lun:.2,spin:-2.6}],[.52,{R:[-.52,1.48,.86],Rd:[0,1,.2],Rp:[-.4,-.6,-.4],L:[.5,1.2,0],bo:[-.4,.12,.04,.14],lun:.7,spin:-6.0}],[.64,{R:[-.92,1.46,.2],Rd:[0,1,.2],Rp:[-.3,-.6,-.6],L:[.46,1.24,.1],bo:[-.8,.08,.06,.1],lun:.8,spin:-6.283}],[1,{spin:-6.2832}]]},
 smash:{T:.78,hit:.54,on:'both',to:'head',all:1,gap:.95,pw:1.8,v:[0,-1,.5],ff:1,k:[[0,{}],[.32,{R:[-.07,2.18,-.02],L:[.07,2.18,-.02],Rp:[-.9,.3,.4],Lp:[.9,.3,.4],Rd:[.2,0,-1],Ld:[-.2,0,-1],bo:[0,-.32,0,-.04],hn:-.2,lun:.4}],[.44,{R:[-.06,2.1,.5],L:[.06,2.1,.5],Rp:[-.9,.2,.2],Lp:[.9,.2,.2],Rd:[.2,.8,-.6],Ld:[-.2,.8,-.6],bo:[0,-.04,0,0],lun:.8}],[.54,{R:[-.05,1.3,.84],L:[.05,1.3,.84],Rd:[.1,1,0],Ld:[-.1,1,0],bo:[0,.4,0,.18],lun:1}],[.62,{R:[-.06,.86,.7],L:[.06,.86,.7],Rd:[.1,.8,.6],Ld:[-.1,.8,.6],bo:[0,.6,0,.3],lun:1.1,hn:.05}],[.78,{R:[-.06,.88,.68],L:[.06,.88,.68],Rd:[.1,.8,.6],Ld:[-.1,.8,.6],bo:[0,.56,0,.28],lun:1.05}],[1,{}]]},
 claw:{T:.52,hit:.48,on:'R',to:'chest',claw:1,gap:.94,pw:1.05,v:[.7,-.3,.6],ff:1,k:[[0,{}],[.28,{R:[-.5,2.02,.08],fR:.35,Rp:[-1,.1,-.2],Rd:[.6,.2,-.8],bo:[-.8,-.12,.08,0],lun:.5}],[.48,{R:[-.06,1.42,.94],fR:.45,Rd:[.9,-.2,.2],Rp:[-.8,.2,0],L:[.3,1.36,.24],bo:[.4,.26,-.04,.14],lun:1}],[.64,{R:[.4,.92,.56],fR:.5,Rd:[.9,-.4,.1],Rp:[-.4,-.2,.6],L:[.34,1.34,.16],bo:[1,.32,-.1,.2],lun:1}],[1,{}]]},
 // a leap at a big one: the fist comes down with the whole weight
 leap:{T:.86,hit:.62,on:'R',to:'head',gap:1.06,pw:1.9,hop:1,v:[0,-.2,1.2],ff:1,k:[[0,{}],[.2,{R:[-.36,1.2,.1],L:[.26,1.2,.3],bo:[-.3,.4,0,.36],lun:.5}],[.4,{R:[-.4,1.76,-.16],Rp:[-.8,.3,-.6],L:[.3,1.62,.6],bo:[-.95,-.12,.06,0],up:.62,lun:.2}],[.54,{R:[-.36,1.86,.2],Rp:[-.8,.4,-.4],L:[.32,1.5,.4],bo:[-.5,.06,.04,0],up:.74,lun:.4}],[.62,{R:[.0,1.62,1.02],Rd:[1,0,0],L:[.36,1.3,.1],bo:[.86,.34,-.03,0],up:.6,lun:.8}],[.78,{R:[.06,1.2,.84],Rd:[1,0,0],L:[.36,1.3,.1],bo:[.9,.5,-.05,.3],up:0,lun:1.1}],[1,{}]]}};
// the other hand
for(const [n,m] of[['crossL','cross'],['jabR','jab'],['hookL','hook'],['upperL','upper'],['bodyR','body'],['elbowL','elbow'],['kickL','kick'],['clawL','claw'],['backL','back'],['leapL','leap']]){const q=B[m];B[n]={...q,m,on:{R:'L',L:'R',K:'KL'}[q.on],v:[-q.v[0],q.v[1],q.v[2]],ff:1-q.ff,k:q.k.map(e=>[e[0],flip(e[1])])}}
for(const n in B){const q=B[n];q.n=n;q.m=q.m||n;q.tr=track(q.k)}
// ---- the one he holds by the throat. ev: what happens and when
const HOLD={R:[-.1,1.84,.74],Rd:[.75,.65,0],Rp:[-.7,-.8,0],L:[.36,1.08,.3],Lp:[.7,-.5,-.4],Ld:[-.5,.8,.2],bo:[.34,-.06,0,.04],lun:.5,fR:.5,fL:.6,hn:-.14},HD=o=>({...HOLD,...o});
const G={
 grab:{T:.6,k:[[0,{}],[.2,{R:[-.42,1.46,.12],fR:.3,Rp:[-.8,-.4,-.4],bo:[-.62,.08,.04,.14],lun:.5}],[.42,HD({R:[-.04,1.44,.92],Rd:[.9,.3,0],bo:[.56,.3,0,.16],fR:.35,lun:1,hn:.05})],[.72,HD({R:[-.1,1.9,.7],bo:[.3,-.14,0,.0]})],[1,HD({})]],ev:[[.42,'seize']]},
 // blows at the one who hangs
 gut:{T:.44,k:[[0,HD({})],[.34,HD({L:[.52,1.0,.0],Lp:[.8,-.3,-.7],bo:[.8,.04,.06,.1]})],[.52,HD({L:[-.02,1.2,.82],Ld:[-.2,1,0],Lp:[1,-.1,0],bo:[-.22,.06,-.03,.1],lun:.7})],[1,HD({})]],ev:[[.52,'hit',0]]},
 face:{T:.5,k:[[0,HD({})],[.36,HD({L:[.66,1.62,.1],Lp:[.9,.4,-.5],bo:[.86,-.04,-.06,.04]})],[.54,HD({L:[.02,1.94,.8],Ld:[-.1,1,0],Lp:[1,.5,0],bo:[-.3,.06,.06,.04],lun:.7})],[.7,HD({L:[-.3,1.86,.6],Ld:[0,1,0],Lp:[1,.4,.2],bo:[-.42,.04,.06,.04]})],[1,HD({})]],ev:[[.54,'hit',2]]},
 knee:{T:.54,k:[[0,HD({})],[.3,HD({R:[-.14,1.72,.6],L:[.16,1.66,.62],bo:[.1,.0,0,.14]})],[.52,HD({kick:[1,-.05,.86,.42],R:[-.12,1.62,.56],L:[.14,1.56,.58],bo:[.1,.1,0,0],lun:.3})],[1,HD({})]],ev:[[.52,'hit',0]]},
 // three ways to throw
 toss:{T:.66,k:[[0,HD({})],[.34,HD({R:[-.6,1.78,-.22],Rp:[-.8,.2,-.6],L:[.26,1.5,.5],bo:[-1,-.12,.06,.14],lun:.6,rod:.3})],[.52,HD({R:[-.02,1.7,.98],Rp:[-.8,0,0],bo:[.6,.24,-.03,.1],lun:1.05,fR:.3})],[.68,{R:[.12,1.3,.86],fR:.3,L:[.4,1.2,.1],bo:[.84,.4,-.05,.16],lun:1.05}],[1,{}]],ev:[[.51,'go',14,2.6]]},
 over:{T:.98,k:[[0,HD({})],[.2,HD({R:[-.26,1.5,.62],L:[.26,1.2,.62],fL:.5,bo:[0,.12,0,.22],ovr:.6})],[.44,HD({R:[-.3,2.24,.04],L:[.3,2.24,.04],Rp:[-1,-.2,.2],Lp:[1,-.2,.2],Rd:[1,0,0],Ld:[-1,0,0],fL:.5,bo:[0,-.24,0,.02],ovr:1,lun:.55,hn:-.25})],[.56,HD({R:[-.3,2.2,-.1],L:[.3,2.2,-.1],Rp:[-1,-.2,.2],Lp:[1,-.2,.2],Rd:[1,0,0],Ld:[-1,0,0],fL:.5,bo:[0,-.36,0,.06],ovr:1,lun:.6,hn:-.2})],[.7,HD({R:[-.28,1.74,.8],L:[.28,1.74,.8],Rp:[-1,0,0],Lp:[1,0,0],fR:.3,fL:.3,bo:[0,.34,0,.1],ovr:1,lun:1.05})],[1,{}]],ev:[[.42,'cry'],[.68,'go',15,3.4]]},
 whirl:{T:1.12,k:[[0,HD({})],[.16,HD({R:[-.52,1.5,.42],Rp:[-.6,-.7,-.3],L:[.1,1.5,.55],bo:[-.5,.1,.05,.16],rod:.7,spin:.5})],[.3,HD({R:[-.72,1.46,.3],Rp:[-.4,-.8,-.3],L:[-.2,1.4,.5],bo:[-.55,-.02,.1,.2],rod:1,spin:-.6,lun:.7})],[.8,HD({R:[-.72,1.5,.3],Rp:[-.4,-.8,-.3],L:[-.2,1.4,.5],bo:[-.5,-.06,.1,.18],rod:1,spin:-11.6,lun:.7})],[.88,{R:[-.2,1.52,.9],fR:.3,L:[.4,1.3,.2],bo:[.5,.2,0,.14],spin:-12.566,lun:1}],[1,{spin:-12.566}]],ev:[[.26,'swing'],[.5,'swing'],[.82,'go',16,3]],sweep:[.24,.84]},
 // and two ways to break him on the ground
 slam:{T:.92,k:[[0,HD({})],[.3,HD({R:[-.12,2.3,.12],L:[.16,1.9,.42],bo:[-.1,-.3,0,-.03],hn:-.25,lun:.5,chk:-.15})],[.4,HD({R:[-.1,2.26,.3],L:[.18,1.8,.5],bo:[0,-.12,0,0],lun:.8,chk:.25})],[.52,HD({R:[-.06,.56,.86],L:[.26,.8,.6],Rd:[1,.2,0],bo:[.2,.72,0,.5],lun:1.15,chk:1,hn:.1})],[.7,HD({R:[-.06,.54,.84],L:[.26,.8,.56],Rd:[1,.2,0],bo:[.2,.72,0,.5],lun:1.15,chk:1,hn:-.1})],[1,{}]],ev:[[.2,'cry'],[.51,'crash',1]]},
 flail:{T:1.5,k:[[0,HD({})],[.13,HD({R:[-.3,2.2,.1],L:[.02,2.1,.16],Rp:[-.9,.1,.3],Lp:[.9,.1,.3],bo:[.3,-.16,0,0],rod:1,lun:.6})],[.27,HD({R:[-.62,.74,.42],L:[-.4,.8,.5],Rp:[-.8,.3,-.4],Lp:[.6,.4,.4],bo:[-.9,.5,.16,.4],rod:1,lun:.9})],[.35,HD({R:[-.6,.78,.42],L:[-.38,.84,.5],Rp:[-.8,.3,-.4],Lp:[.6,.4,.4],bo:[-.88,.48,.16,.38],rod:1,lun:.9})],[.5,HD({R:[-.02,2.26,.12],L:[.14,2.2,.1],Rp:[-.9,.1,.3],Lp:[.9,.1,.3],bo:[0,-.16,0,0],rod:1,lun:.6})],[.64,HD({R:[.44,.78,.5],L:[.62,.74,.42],Rp:[-.6,.4,.4],Lp:[.8,.3,-.4],bo:[.9,.5,-.16,.4],rod:1,lun:.9})],[.72,HD({R:[.42,.8,.5],L:[.6,.78,.42],Rp:[-.6,.4,.4],Lp:[.8,.3,-.4],bo:[.88,.48,-.16,.38],rod:1,lun:.9})],[.84,{R:[-.1,1.7,.7],fR:.3,L:[.3,1.5,.5],bo:[-.2,.1,0,.1],lun:.8}],[1,{}]],ev:[[.26,'crash',0,1],[.63,'crash',0,1],[.8,'go',7,3.6]]}};
for(const n in G){G[n].n=n;G[n].tr=track(G[n].k)}
// what follows what: each row is one thought. The last blow of a row ends it
const ROWS={man:[['jab','cross','hookL','kick'],['cross','hookL','upper'],['jab','jab','cross','back'],['bodyR','hookL','elbow','kickL'],['claw','clawL','head'],['jab','upper','smash'],['hookL','body','upper'],['cross','clawL','back'],['elbow','elbowL','kick'],['jabR','crossL','hook','smash']],
 big:[['body','bodyR','hook','leap'],['kick','cross','crossL','leapL'],['claw','clawL','smash'],['bodyR','upperL','kick'],['cross','body','hook','smash'],['clawL','claw','leap']]};
export function makeHands(X){const {S,hero,king,fx,FX,H}=X,gore=makeGore(X.scene,H),K=unrow(row(BASE),{}),cur=row(BASE),tgt=row(BASE),rest=row({rw:0,lw:0,bo:[0,.05,0,.02],lun:0,fR:.42,fL:.42,R:[-.42,1.05,.2],L:[.42,1.05,.2]});
 const push=[];let m=null,rowNow=[],lastRow=null,lastB='',rowT=0,fight=0,want=0,on=false,yaw=0,g=null,lastG='';const fly=[];const a=V(),b=V(),c=V(),d=V(),prev=[V(),V()];
 // ---- the picture of the speed: a dark band with a hot edge behind each fist
 const TN=16,rib=[0,1].map(()=>{const g=new THREE.BufferGeometry(),p=new THREE.BufferAttribute(new Float32Array(TN*6),3),q=new THREE.BufferAttribute(new Float32Array(TN*8),4);g.setAttribute('position',p);g.setAttribute('color',q);const ix=[];for(let i=0;i<TN-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));o.frustumCulled=false;o.visible=false;o.renderOrder=5;X.scene.add(o);return{o,p,q,l:[]}});
 const palm=(i,o)=>{const A=i?king.armL:king.armR;return A.hand.localToWorld(o.copy(A.palm))},foot=(i,o)=>(i?king.legL:king.legR).foot.getWorldPosition(o);
 function ribbon(dt,hot){for(const i of[0,1]){const r=rib[i],L=r.l;for(const q of L)q.t-=dt*7.5;const kk=hot&&(hot===(i?'KL':'K')),h=hot&&(hot===(i?'L':'R')||hot==='both'||kk);if(h){const p=kk?foot(i,V()):palm(i,V());if(!L.length||p.distanceToSquared(L[0].p)>.0016){L.unshift({p,t:1});if(L.length>TN)L.pop()}}while(L.length&&L[L.length-1].t<=0)L.pop();r.o.visible=L.length>2;if(!r.o.visible)continue;
   for(let j=0;j<TN;j++){const q=L[min(j,L.length-1)],n=L[min(j+1,L.length-1)],w=L[max(0,min(j-1,L.length-2))];a.copy(w.p).sub(n.p);b.copy(X.cam.position).sub(q.p);c.crossVectors(a,b).normalize().multiplyScalar(.095*q.t+.02);r.p.setXYZ(j*2,q.p.x+c.x,q.p.y+c.y,q.p.z+c.z);r.p.setXYZ(j*2+1,q.p.x-c.x,q.p.y-c.y,q.p.z-c.z);const e=j<L.length?q.t*q.t:0,o=sm(j/2);r.q.setXYZW(j*2,1.5*e*e,.26*e*e,.05*e,.62*e*o);r.q.setXYZW(j*2+1,.03,.02,.025,.5*e*o)}r.p.needsUpdate=r.q.needsUpdate=true}}
 // ---- who is in front. The way he is pushed matters more than the distance
 const lead=()=>{const v=X.push();return v?atan2(v[0],v[1]):null};
 const alive=z=>!z.dead&&!z.cine&&!z.held&&!z.hide&&!z.alt&&X.zombies.includes(z);
 function aimAt(r=4.6){const h=hero.position,w=lead(),f=w??S.camYaw;let o=null,bs=1e9;for(const z of X.zombies){if(!alive(z))continue;const p=z.g.position,dx=p.x-h.x,dz=p.z-h.z,l=hypot(dx,dz)-.4*z.g.scale.x;if(l>r||abs(p.y-h.y)>2.6)continue;const e=abs(wrap(atan2(dx,dz)-f)),s=l*(1+(w===null?.35:.9)*e)+(w!==null&&e>1.4?4:0);if(s<bs){bs=s;o=z}}return o}
 const near=r=>X.zombies.filter(z=>alive(z)&&hypot(z.g.position.x-hero.position.x,z.g.position.z-hero.position.z)<r+.4*z.g.scale.x);
 function next(o){const big=o&&o.g.scale.x>1.32,set=ROWS[big?'big':'man'];if(!rowNow.length||rowT<=0){const l=set.filter(q=>q!==lastRow);lastRow=pick(l);rowNow=[...lastRow]}
  let n=rowNow.shift();const l=near(2.5);// the crowd changes the plan: one behind the back, or a ring of them
  if(l.length>2&&!B[n].all&&random()<.55){const f=o?atan2(o.g.position.x-hero.position.x,o.g.position.z-hero.position.z):hero.rotation.y;if(l.some(z=>abs(wrap(atan2(z.g.position.x-hero.position.x,z.g.position.z-hero.position.z)-f))>1.6)||l.length>4)n=random()<.6?pick(['back','backL']):'smash'}
  if(!o&&B[n].near)n='cross';if(o&&B[n].hop&&!big)n='smash';if(B[n].m===lastB)n=pick(['cross','hookL','claw','upper','kick'].filter(q=>B[q].m!==lastB));lastB=B[n].m;return n}
 function begin(n,o){const Q=B[n];m={Q,n,o,t:0,end:!rowNow.length};rowT=1.5;const h=hero.position;m.f=o?atan2(o.g.position.x-h.x,o.g.position.z-h.z):lead()??(X.touch()?hero.rotation.y:S.camYaw);m.big=o?o.g.scale.x>1.32:false;m.air=0;return m}
 const free=()=>on&&S.down<=0&&!S.cine&&!S.swim&&!S.air&&!(S.dash>0);
 function strike(){if(!free())return false;if(g){if(g.n!=='hold'){g.want='hit';return true}return play(var_(['gut','face','knee']))}if(m){if(m.t>m.Q.T*.3)want=.35;return false}const o=aimAt();begin(next(o),o);return true}
 // where the blow should land on this very body
 const spot=(z,to,o)=>{const s=z.g.scale.x;if(to==='belly')return boneAt(z,s>2?BONE.PEL:BONE.SPI,o);if(to==='chest'||s>1.9&&!(m&&m.Q.hop))return boneAt(z,BONE.CHE,o);boneAt(z,BONE.HEA,o);o.y+=.07*s;return o};
 const toRoot=p=>{const y=hero.rotation.y+K.spin,h=hero.position,x=p.x-h.x,z=p.z-h.z;return[(x*cos(y)-z*sin(y))/1.2,(p.y-h.y)/1.2,(x*sin(y)+z*cos(y))/1.2]};
 // ---- the blow lands
 function land(){const {Q,o}=m,h=hero.position,f=hero.rotation.y,sf=sin(f),cf=cos(f),l=near(Q.all?2.5:2.2).sort((p,q)=>(q===o)-(p===o)||p.g.position.distanceToSquared(h)-q.g.position.distanceToSquared(h));let n=0,dead=0;const cap=Q.all?6:Q.on.startsWith('K')?2:1;
  for(const z of l){const p=z.g.position,dx=p.x-h.x,dz=p.z-h.z,D=hypot(dx,dz)||1,s=z.g.scale.x;if(D>Q.gap*1.2+.62+.5*s||!Q.all&&z!==o&&abs(wrap(atan2(dx,dz)-f))>.9)continue;const side=Q.v[0]*(n?.6:1),u=[(sf*.6+dx/D*.4)*Q.v[2]+cf*side,(cf*.6+dz/D*.4)*Q.v[2]-sf*side],ul=hypot(...u)||1;
   const big=s>1.32,at=spot(z,Q.to,V());n++;z.bh=1;X.hit(z,Q.pw*(m.end?1.2:1)*(n>1?.5:1),Q);if(z.dead)dead++;const pw=Q.pw/max(1,z.T.size*z.T.size*.8);
   // the body answers: it is thrown the way the fist went, the head first
   z.fk=.34;z.sst=0;z.fs=side||rnd(-.5,.5);if(z.b){z.b.vx-=9*min(1.4,Q.pw)/max(1,s);z.b.vz-=side*9/max(1,s)}
   if(z.dead){const F=(Q.on.startsWith('K')?9:6)*min(1.4,Q.pw)/z.T.size;z.kv=[u[0]/ul*F,u[1]/ul*F];z.hv=Q.lift?6.5:Q.v[1]>0?2+3*Q.v[1]:.4;z.die=3}
   else if(!X.boss(z)){const k=.42*pw*(m.end?1.5:1)*(Q.on.startsWith('K')?2:1);push.push({z,x:u[0]*k,y:u[1]*k,t:0});z.stun=max(z.stun||0,big?(m.end?.6:.1):Q.lift?1:.62+.3*(m.end?1:0));z.hitCd=max(z.hitCd||0,big?(m.end?.8:.2):.8);if(Q.lift&&!big){z.hv=5.6;z.hy=.01}}
   a.set(u[0]/ul,Q.v[1]*.8,u[1]/ul);gore.spray(at,a,Q.claw?13:z.dead?12:6+Math.round(3*Q.pw),Q.claw?6:4.6,min(1.7,.8+.25*s));const metal=z.T.plate||z.T.shield||z.type==='skel';if(metal){FX.sparks(at,12,[2.2,1.5,.7],5,.07,.3);X.sfx('clang',.22,rnd(.7,.95),.06)}
   for(let i=0;i<5;i++)fx.push({o:X.puff(at,i%2?0x120808:0x3a0c08,rnd(.14,.34),.7),t:rnd(.22,.45),s:1.3,mat:1,v:V(a.x*rnd(1,4)+rnd(-1,1),rnd(.2,1.8),a.z*rnd(1,4)+rnd(-1,1))});
   if(n===1){X.flashHit(at,(.5+.35*Q.pw)*(m.end?1.25:1));m.at=at}if(n>=cap)break}
  const heavy=Q.pw>=1.3||m.end;if(n){X.snd(heavy?'heavy':'punch',.5+.12*min(3,n));if(heavy&&random()<.6||Q.claw)X.snd(Q.claw?'tear':'bone',.28);S.stop=max(S.stop||0,heavy?.1:.055);X.shake((heavy?.42:.24)+.04*n)}
  if(Q.n==='smash'||Q.hop){const p=V(h.x+sf*1.15,0,h.z+cf*1.15);p.y=H(p.x,p.z)+.05;X.ring(p,Q.hop?4.4:3.6,0x8a5a48,.4);X.thud(.9,38);X.shake(.5);for(let i=0;i<10;i++){const q=i/10*6.283;fx.push({o:X.puff(V(p.x+sin(q)*.8,p.y+.2,p.z+cos(q)*.8),i%3?0x6a6054:0x2a1c18,rnd(.5,1),.4),t:rnd(.35,.7),s:2,mat:1,v:V(sin(q)*2.6,rnd(.3,1.1),cos(q)*2.6)})}X.chips&&X.chips(p,8);if(!n)S.stop=.05}
  X.done&&X.done(n,dead);return n}
 // ===== the hold. The one he has taken is a loose body, tied at the neck to the king's palm
 const var_=l=>{const n=pick(l.filter(q=>q!==lastG));lastG=n;return n},light=z=>z.g.scale.x<=1.32&&!z.rg&&!X.boss(z)&&z.b&&z.b.M;
 const TOR=[1,2,3,6],ALL=[0,1,2,3,6,9,12],RJ=[BONE.PEL,BONE.CHE,BONE.HEA,BONE.UAL,BONE.FAL,BONE.HAL,BONE.UAR,BONE.FAR,BONE.HAR,12,13,14,15,16,17];
 const catchable=(r=3.4)=>{const o=aimAt(r);if(o&&light(o))return o;let q=null,bd=r;for(const z of near(r))if(light(z)){const d_=hypot(z.g.position.x-hero.position.x,z.g.position.z-hero.position.z);if(d_<bd){bd=d_;q=z}}return q};
 function play(n){const Q=G[n];g.n=n;g.Q=Q;g.u=0;g.e=0;g.hits=null;return true}
 function grab(o){if(!free())return false;if(g)return toss();if(m&&!m.hit)return false;o=o||catchable();if(!o||!alive(o)||!light(o))return false;m=null;want=0;g={z:o,has:false,t:0,w:0,flash:0,n:'',Y:V(0,1,0),Z:V(0,0,1),at:V(),sw:V()};play('grab');X.snd('air',.25);const h=hero.position;g.f=atan2(o.g.position.x-h.x,o.g.position.z-h.z);return true}
 function toss(){if(!g)return false;if(g.n!=='hold'){g.want='toss';return true}aimThrow();return play(near(3.2).length>2?var_(['whirl','whirl','over']):var_(['toss','over','whirl']))}
 function slam(){if(!g)return false;if(g.n!=='hold'){g.want='slam';return true}return play(var_(['slam','flail']))}
 // he throws at somebody if anybody is there
 function aimThrow(){const h=hero.position,f=lead()??hero.rotation.y;let q=null,bs=1e9;for(const z of X.zombies){if(!alive(z)||z===g.z)continue;const dx=z.g.position.x-h.x,dz=z.g.position.z-h.z,l=hypot(dx,dz),e=abs(wrap(atan2(dx,dz)-f));if(l>15||l<1.4||e>1.1)continue;const s=l+9*e;if(s<bs){bs=s;q=z}}g.to=q;g.f=q?atan2(q.g.position.x-h.x,q.g.position.z-h.z):f}
 function seize(){const z=g.z,b_=z.b;if(!alive(z)||hypot(z.g.position.x-hero.position.x,z.g.position.z-hero.position.z)>2.6+.3*z.g.scale.x){g=null;return}
  const k=b_.k.n;X.snd('punch',.5);X.sfx('roar',.22,1.5,.05);S.stop=.05;X.shake(.22);
  // bones and ghosts can not hang from a hand
  if(k==='skel'||k==='ghost'||k==='blob'){z.bh=1;boneAt(z,BONE.CHE,a);X.snd('bone',.6);X.hit(z,9,null);if(!z.dead)X.kill(z);X.fed&&X.fed(z,a.clone(),.5);g=null;return}
  z.cine=HOLDER;z.bh=1;z.act=null;z.tok=0;z.sst=0;z.hv=0;z.stun=0;g.loc=RJ.map(i=>{const p=b_.P[i];return[p[0],p[1],p[2]]});g.s=z.g.scale.x;b_.hit[0]=b_.hit[1]=b_.hit[2]=0;fall(z,0,0,0);g.has=true;g.w=0;g.t=0;g.neck=[0,1,2].map(j=>g.loc[1][j]*.42+g.loc[2][j]*.58)}
 const HOLDER={hold:1};
 // where the held one must be: told by the palm and by the three numbers of the pose
 function tie(dt){const z=g.z,r=z.b.rag;if(!r||!r.P)return;const y=hero.rotation.y+K.spin,f=a.set(sin(y),0,cos(y)),rt=b.set(-cos(y),0,sin(y)),at=palm(0,V()),s=g.s;
  const Y=V(0,1,0),ch=K.chk*PI/2;Y.set(f.x*sin(ch),cos(ch),f.z*sin(ch));const arm=V(hero.position.x,hero.position.y+1.78,hero.position.z).addScaledVector(rt,.1).sub(at).normalize();if(K.rod>.01)Y.lerp(arm,K.rod).normalize();
  if(K.ovr>.01){const l=palm(1,V());at.lerp(l.add(at).multiplyScalar(.5).add(V(0,.1,0)),K.ovr);Y.lerp(rt,K.ovr).normalize()}
  // he swings a little after the hand
  g.sw.lerp(V(at.x-g.at.x,0,at.z-g.at.z).multiplyScalar(g.w>.5&&dt>0?.05/dt:0).clampLength(0,.5),min(1,dt*6));g.at.copy(at);if(K.rod+abs(K.chk)+K.ovr<.4)Y.add(g.sw).normalize();
  const Z=V(-f.x,0,-f.z).lerp(V(0,1,0),cl(max(K.chk,K.ovr,K.rod*.6)));Z.addScaledVector(Y,-Z.dot(Y)).normalize();const X_=V().crossVectors(Y,Z);
  const A=K.ovr>.5?[0,1,2].map(j=>(g.loc[0][j]+g.loc[1][j])/2):g.neck;g.w=min(1,g.w+dt*8);const w=g.w*g.w*(3-2*g.w),set=K.rod>.5||K.ovr>.3||K.chk>.5?ALL:TOR;
  const pin=set.map(i=>{const q=g.loc[i],x=(q[0]-A[0])*s,y_=(q[1]-A[1])*s,z_=(q[2]-A[2])*s,t=[at.x+X_.x*x+Y.x*y_+Z.x*z_,at.y+X_.y*x+Y.y*y_+Z.y*z_,at.z+X_.z*x+Y.z*y_+Z.z*z_],P=r.P[i];return{i,p:[0,1,2].map(j=>P[j]+(t[j]-P[j])*w)}});
  // while there is life in him he holds on to the wrist and kicks
  g.t+=dt;const life=1-cl(g.t/7);if(set===TOR&&g.n!=='grab'){const el=V(hero.position.x,hero.position.y+1.9,hero.position.z).addScaledVector(rt,.36).sub(at).normalize();for(const [i,o]of[[5,.1],[8,.2]]){const P=r.P[i],t=[at.x+el.x*o+X_.x*(i===5?.07:-.07),at.y+el.y*o+.02,at.z+el.z*o+X_.z*(i===5?.07:-.07)],e=min(1,g.t*3)*(.55+.45*life);pin.push({i,p:[0,1,2].map(j=>P[j]+(t[j]-P[j])*e)})}
   for(const i of[11,14]){const O=r.O[i],q=sin(g.t*(13+i*.4)+i*2)*.02*life*s*(dt*60);O[0]-=f.x*q;O[2]-=f.z*q;O[1]-=abs(q)*.4}}
  r.pin=pin;r.rest=0;lie(z,dt);const F=g.flash=max(0,g.flash-dt*6);z.b.hit[0]=.7*F;z.b.hit[1]=.1*F;z.b.hit[2]=.06*F}
 // blood, sound and weight of a blow at a body
 function hurtFx(p,dir,k,big){gore.spray(p,dir,big?16:9,big?6:4.4,k);X.flashHit(p,big?1.1:.7);X.snd(big?'heavy':'punch',big?.9:.7);if(big)X.snd('bone',.35);S.stop=max(S.stop||0,big?.09:.05);X.shake(big?.5:.3);for(let i=0;i<5;i++)fx.push({o:X.puff(p,i%2?0x120808:0x3a0c08,rnd(.14,.34),.7),t:rnd(.22,.45),s:1.3,mat:1,v:V(dir.x*rnd(1,4)+rnd(-1,1),rnd(.2,1.8),dir.z*rnd(1,4)+rnd(-1,1))})}
 function around(p,r,pw,skip,Q){let n=0;for(const z of X.zombies.slice()){if(!alive(z)||z===skip)continue;const q=z.g.position,dx=q.x-p.x,dz=q.z-p.z,l=hypot(dx,dz)||1;if(l>r+.4*z.g.scale.x||abs(q.y-p.y)>2.4)continue;n++;z.bh=1;X.hit(z,pw,Q);const big=z.g.scale.x>1.32;z.fk=.34;z.sst=0;z.fs=rnd(-.6,.6);if(z.dead){z.kv=[dx/l*6,dz/l*6];z.hv=4;z.die=3}else if(!X.boss(z)){push.push({z,x:dx/l*(big?.3:1.1),y:dz/l*(big?.3:1.1),t:0});z.stun=max(z.stun||0,big?.4:1.1);z.hitCd=max(z.hitCd||0,.9);if(!big){z.hv=4.4;z.hy=.01}}gore.spray(boneAt(z,BONE.CHE,V()),V(dx/l,.6,dz/l),7,4.5,1)}return n}
 // the hand opens
 function letGo(dead){const z=g.z,h=g;if(h.has){z.fell=1;h.has=false;if(z.b.rag)z.b.rag.pin=null;if(dead){z.cine=null;if(!z.dead)X.kill(z)}}return z}
 function event(e){const z=g.z,y=hero.rotation.y+K.spin,f=V(sin(y),0,cos(y)),h=hero.position;const what=e[1];
  if(what==='seize')return seize();if(!g.has)return;
  if(what==='hit'){const r=z.b.rag,p=V(...r.P[e[2]]);if(e[2]===0)p.y+=.18*g.s;g.flash=1;g.t=max(0,g.t-.6);hurtFx(p,V(f.x,.5,f.z),1,false);for(const i of e[2]?[2]:[0,9,12]){const O=r.O[i];O[0]-=f.x*.09;O[2]-=f.z*.09}g.n_=(g.n_||0)+1;z.hp-=z.max*.34;z.fill&&(z.fill.scale.x=max(.01,z.hp/z.max));if(z.hp<=0||g.n_>2){const q=letGo(true);throwBody(q,f.x*5,2.4,f.z*5,.5);X.fed&&X.fed(q,p.clone(),1);X.snd('bone',.6);g.over=1}}
  else if(what==='cry')X.sfx('roar',.3,.75,.08);
  else if(what==='swing')X.snd('air',.4);
  else if(what==='go'){letGo(false);let v=e[2],up=e[3],to=g.to&&alive(g.to)?g.to:null,fx_=sin(g.f),fz=cos(g.f);z.cine=HOLDER;if(to){const p=boneAt(to,BONE.CHE,V()),q=z.b.rag.P[1],dx=p.x-q[0],dz=p.z-q[2],l=hypot(dx,dz)||1,t=max(.12,l/v);fx_=dx/l;fz=dz/l;up=cl((p.y-q[1])/t+7.5*t,-2,8)}
   throwBody(z,fx_*v,up,fz*v,g.n==='over'?.1:.35);fly.push({z,t:0,v:[fx_,fz],sp:v,seen:new Set(),back:hero.position.clone()});X.snd('air',.5);X.shake(.2);g.over=1}
  else if(what==='crash'){const r=z.b.rag,p=V(...r.P[1]),gy=H(p.x,p.z);p.y=gy+.15;X.thud(1,34);X.ring(V(p.x,gy+.05,p.z),e[3]?3.2:4.8,0x8a5a48,.45);hurtFx(p,V(rnd(-.3,.3),1,rnd(-.3,.3)),1.25,true);for(let i=0;i<4;i++)gore.stain(p.x+rnd(-.6,.6),p.z+rnd(-.6,.6),rnd(.5,1.1));X.shake(.7);for(let i=0;i<12;i++){const q=i/12*6.283;fx.push({o:X.puff(V(p.x+sin(q)*.8,gy+.2,p.z+cos(q)*.8),i%3?0x6a6054:0x2a1c18,rnd(.5,1.1),.45),t:rnd(.35,.8),s:2.2,mat:1,v:V(sin(q)*3,rnd(.3,1.3),cos(q)*3)})}around(p,e[3]?2.1:2.9,e[3]?1.1:1.7,z,null);g.flash=1;if(e[2]){const q=letGo(true);X.fed&&X.fed(q,p.clone().setY(gy+.5),1);X.snd('gulp',.3);g.over=1}}}
 // the thrown ones: they knock down whoever stands in the way and break on the ground
 function flight(dt){for(let i=fly.length-1;i>=0;i--){const o=fly[i],z=o.z,r=z.b&&z.b.rag;o.t+=dt;if(!r||!r.P||!X.zombies.includes(z)){fly.splice(i,1);continue}lie(z,dt);const p=V(...r.P[0]);let end=o.t>2.2;
   for(const q of X.zombies){if(!alive(q)||q===z||o.seen.has(q))continue;const d_=hypot(q.g.position.x-p.x,q.g.position.z-p.z);if(d_<.75+.45*q.g.scale.x&&abs(q.g.position.y+1-p.y)<1.7){o.seen.add(q);q.bh=1;X.hit(q,1.9,null);const big=q.g.scale.x>1.32;q.fk=.34;q.sst=0;q.fs=rnd(-.6,.6);boneAt(q,BONE.CHE,a);hurtFx(a.clone(),V(o.v[0],.4,o.v[1]),1.1,true);if(q.dead){q.kv=[o.v[0]*7,o.v[1]*7];q.hv=3.5;q.die=3}else if(!X.boss(q)){push.push({z:q,x:o.v[0]*(big?.5:1.4),y:o.v[1]*(big?.5:1.4),t:0});q.stun=max(q.stun||0,big?.7:1.3);if(!big){q.hv=4;q.hy=.01}}if(big||o.seen.size>2){end=true;throwBody(z,-o.v[0]*2,2,-o.v[1]*2,.3)}else throwBody(z,o.v[0]*o.sp*.55,1.6,o.v[1]*o.sp*.55,.3)}}
   if(o.t>.12&&p.y<H(p.x,p.z)+.34*z.g.scale.x){end=true;gore.spray(p,V(o.v[0]*.6,.7,o.v[1]*.6),12,4.5,1);gore.stain(p.x,p.z,rnd(.7,1.2));X.thud(.6,46);X.snd('bone',.3)}
   if(end){fly.splice(i,1);z.cine=null;z.fell=1;if(!z.dead)X.kill(z)}}}
 // one step of the hold: true while it is his arms that hold somebody
 function holdStep(dt){const Q=g.Q,z=g.z,h=hero.position;if(!free()||g.has&&!X.zombies.includes(z)){drop();return}
  if(g.n==='hold'){sample(HT,0,tgt);const br=sin(performance.now()/420);tgt[OFF.R+1]+=.02*br;tgt[OFF.bo+1]+=.014*br;if(X.speed()>1)tgt[OFF.lun]=0;g.long+=dt;if(X.held()&&g.long>.12)g.want='hit';if(g.long>5.5){aimThrow();play(var_(['slam','toss']));return}
   if(g.want){const w=g.want;g.want=0;w==='hit'?play(var_(['gut','face','knee'])):w==='toss'?toss():slam()}return}
  g.u+=dt/Q.T;const u=g.u;sample(Q.tr,min(1,u),tgt);if(!g.has&&g.n==='grab'){const p=z.g.position,dx=p.x-h.x,dz=p.z-h.z,D=hypot(dx,dz)||1;if(!alive(z)){g=null;return}g.f=atan2(dx,dz);const go=cl((D-1.02)*min(1,dt*15),-2.5*dt,10*dt);X.move(dx/D*go,dz/D*go);z.stun=max(z.stun||0,.3)}
  if(g.n!=='gut'&&g.n!=='face'&&g.n!=='knee'&&(g.n!=='grab'||!g.has)&&g.n!=='slam'&&g.n!=='flail')hero.rotation.y+=wrap(g.f-hero.rotation.y)*min(1,dt*(g.n==='grab'?20:9));
  if(Q.sweep&&u>Q.sweep[0]&&u<Q.sweep[1]){g.hits=g.hits||new Set();for(const q of near(2.9))if(!g.hits.has(q)){g.hits.add(q);around(q.g.position,.05,1.2,z,null);X.snd('punch',.6);X.shake(.3);S.stop=.03}}
  while(g&&g.e<Q.ev.length&&u>=Q.ev[g.e][0]){const e=Q.ev[g.e++];event(e)}
  if(g&&u>=1){cur[OFF.spin]=wrap(cur[OFF.spin]);if(g.over||!g.has){g=null;return}g.n='hold';g.long=0}}
 function drop(){if(!g)return;if(g.has){const z=letGo(true);if(z.b.rag&&z.b.rag.P)throwBody(z,0,0,0)}g=null}
 const HT=track([[0,HD({})],[1,HD({})]]);
 // the body slides away after the blow, it does not jump
 const slide=dt=>{for(let i=push.length-1;i>=0;i--){const q=push[i],a0=q.t,b0=q.t=min(1,q.t+dt*5.5),k=(1-(1-b0)**3)-(1-(1-a0)**3);if(alive(q.z))X.shove(q.z,q.x*k,q.y*k);if(b0>=1)push.splice(i,1)}};
 // ---- every step of the game
 function step(dt){on=X.on();if(!on){if(S.hk){S.hk=null;king.g.rotation.y=0;m=null}S.hkZ=0;if(g)drop();flight(dt);S.hkS=0;gore.step(dt);ribbon(dt,0);return}
  slide(dt);flight(dt);rowT-=dt;if(want>0)want-=dt;const h=hero.position;if(X.held()&&m&&m.t>m.Q.T*.5)want=.1;if(X.held()&&!m&&!g)want=.1;
  if(m&&!free()){m=null}
  if(g){holdStep(dt)}
  if(!g&&!m&&want>0&&free()){want=0;const o=aimAt();begin(next(o),o)}
  let rate=g?(g.n==='hold'?14:46):11;const foe=S.near<9?1:0;S.hkZ=(S.hkZ||0)+((S.near<6||m||g?1:0)-(S.hkZ||0))*min(1,dt*(S.near<6||m||g?2.2:.8));fight+=(max(foe,m?1:0)-fight)*min(1,dt*(m?14:foe>fight?6:1.6));
  if(g){}
  else if(m){const Q=m.Q,u=(m.t+=dt)/Q.T,o=m.o&&!m.o.dead&&X.zombies.includes(m.o)?m.o:null;rate=u<Q.hit*.6?38:60;sample(Q.tr,min(1,u),tgt);
   // he steps to the one he hits: fast before the blow, not at all after it
   if(o&&u<Q.hit){const p=o.g.position,dx=p.x-h.x,dz=p.z-h.z,D=hypot(dx,dz)||1,G=Q.gap+.34*o.g.scale.x-(Q.near?.1:0);m.f=atan2(dx,dz);const go=cl((D-G)*min(1,dt*15),-2.5*dt,(Q.hop?11:8.5)*dt);X.move(dx/D*go,dz/D*go);const y=max(-.4,min(2.4,spotY(o,Q)));m.y=y}
   else if(!o&&u<Q.hit&&u>.2)X.move(sin(m.f)*2.2*dt,cos(m.f)*2.2*dt);
   hero.rotation.y+=wrap(m.f-hero.rotation.y)*min(1,dt*20);S.face=hero.rotation.y;
   // the fist finds the real place on this body
   const w=o?sm((u-Q.hit*.55)/(Q.hit*.4))*(1-sm((u-Q.hit-.06)/.16)):0;if(w>0&&Q.on!=='H'){const q=toRoot(spot(o,Q.to,d)),k=Q.on.startsWith('K');if(Q.hop){const e=cl((q[1]-1.62)*w,-.7,1.2);tgt[OFF.up]=max(0,tgt[OFF.up]+e*sm((u-.2)/.3))}
    const ups=tgt[OFF.up],set=(i,sx,off)=>{const x=cl(q[0]+off,-.35,.35),y=cl(q[1],k?.35:.8+ups,k?1.35:2.15+ups),z=cl(q[2]-.16*o.g.scale.x,.45,k?1.35:1.12),j=sx;tgt[j]+=(x-tgt[j])*w*.8;tgt[j+1]+=(y-tgt[j+1])*w;tgt[j+2]+=(z-tgt[j+2])*w*.8};
    if(k)set(0,OFF.kick+1,0);else if(!Q.near){if(Q.on==='R'||Q.on==='both')set(0,OFF.R,Q.on==='both'?-.07:0);if(Q.on==='L'||Q.on==='both')set(1,OFF.L,Q.on==='both'?.07:0)}
    // a low target bends his back, a high one straightens it
    if(!k&&!Q.hop){const e=cl(1.42-q[1],-.4,.6);tgt[OFF.bo+1]+=e*.42*w;tgt[OFF.bo+3]+=max(0,e)*.3*w}}
   if(!m.snd&&u>Q.hit-.16/Q.T){m.snd=1;X.snd('air',.18+.12*Q.pw)}
   if(!m.hit&&u>=Q.hit){m.hit=1;land()}
   if(m.hit&&u>(Q.hit+.62*(1-Q.hit))&&want>0){want=0;const t=aimAt();begin(next(t),t);const w0=cur[OFF.spin];if(abs(w0)>3)cur[OFF.spin]=wrap(w0)}
   else if(u>=1){m=null;cur[OFF.spin]=wrap(cur[OFF.spin])}}
  if(!m&&!g){const sp=X.speed(),run=cl((sp-6)/4),k=sm(fight)*(1-.75*run),t=performance.now()/1000,br=sin(t*2.6);for(let i=0;i<SZ;i++)tgt[i]=rest[i]+((i>=OFF.spin&&i<OFF.spin+1?0:B0[i])-rest[i])*k;tgt[OFF.R+1]+=.018*br*k;tgt[OFF.L+1]+=.018*sin(t*2.6+.7)*k;tgt[OFF.bo+1]+=.012*br;tgt[OFF.lun]*=1-cl(sp/2);if(sp>1)tgt[OFF.bo]*=.35}
  const e=1-exp(-dt*rate);for(let i=0;i<SZ;i++)cur[i]+=(tgt[i]-cur[i])*e;unrow(cur,K);K.claw=(1-K.rw)*(1-cl(X.speed()/9)*.7);K.ff=m?m.Q.ff:0;K.kick[4]=m&&m.Q.on==='KL'?0:1;if(K.kick[0]<.02)K.kick=[0,0,0,0,K.kick[4]];S.hk=K;S.hkB=!!m||!!g&&g.n!=='hold';S.hkS=m?.4:g?(g.n==='hold'?.72:.25):0;king.g.rotation.y=K.spin;
  gore.step(dt)}
 const B0=row(BASE),spotY=(o,Q)=>spot(o,Q.to,d).y-hero.position.y;
 return{K,strike,grab,toss,slam,catchable,drop,G,fly,get held(){return g&&g.has?g.z:null},get hold(){return g},play:n=>g&&play(n),step,land,B,get busy(){return !!m||!!g},get move(){return m},gore,
  // after the king has taken his pose
  after(dt){if(g&&g.has)tie(dt);if(on)ribbon(dt,m&&m.t>m.Q.T*(m.Q.hit-.22)&&m.t<m.Q.T*(m.Q.hit+.2)?m.Q.on:0)},
  // for the tests: one blow by its name
  test(n,o){begin(n,o??aimAt());return m},reset(){m=null;for(const z of[g&&g.has&&g.z,...fly.map(q=>q.z)])if(z){z.cine=null;z.fell=1;z.dead=z.dead||.001;if(z.b.rag)z.b.rag.pin=null}g=null;fly.length=0;push.length=0;want=0;S.hkS=0;S.hk=null;S.hkB=false;S.hkZ=0;king.g.rotation.y=0;gore.clear()}}}
