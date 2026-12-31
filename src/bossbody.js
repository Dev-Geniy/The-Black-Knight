// ===== weight. A king asks for a pose, his body gets there the way such a body can: every part hangs on a spring of its own, the hips start,
// the trunk goes after them, then the shoulder, the forearm, the hand and whatever is in it. A heavy one gathers slowly and overshoots, a light one snaps.
// A blow that lands does not wait for the move to end: it is a push into the same springs, and each king has his own answer to it
const {sin,cos,PI,max,min,abs,hypot,exp}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)};
const ONE=[['y','hip'],['px','hip'],['pz','hip'],['pv','hip'],['pr','hip'],['kneel','hip'],['seat','hip'],['tilt','trunk'],['tx','trunk'],['ty','trunk'],['tz','trunk'],['hx','head'],['hy','head'],['hr','head'],['nk','head'],['jaw','jaw'],['club','tool']];
const G=[],AT={};ONE.forEach(([n,g],i)=>{AT[n]=i;G.push(g)});let n0=ONE.length;
for(const n of['ax','ay','az']){AT[n]=n0;G.push('arm','arm');n0+=2}AT.el=n0;G.push('fore','fore');n0+=2;AT.wl=n0;AT.wr=n0+3;for(let i=0;i<6;i++)G.push('hand');n0+=6;AT.ft=n0;for(let i=0;i<8;i++)G.push('foot');const NC=n0+8;
const flat=(p,o,add=0)=>{if(!add)o.fill(0);const k=add||1;for(let i=0;i<ONE.length;i++){const q=p[ONE[i][0]];if(q)o[i]+=q*k}for(const n of['ax','ay','az','el']){const q=p[n];if(q){o[AT[n]]+=(q[0]||0)*k;o[AT[n]+1]+=(q[1]||0)*k}}for(const n of['wl','wr']){const q=p[n];if(q)for(let i=0;i<3;i++)o[AT[n]+i]+=(q[i]||0)*k}if(p.ft)for(let i=0;i<8;i++)o[AT.ft+i]+=(p.ft[i]||0)*k;return o};
const full=(a,o)=>{o.w=1;o.qk=60;for(let i=0;i<ONE.length;i++)o[ONE[i][0]]=a[i];for(const n of['ax','ay','az','el']){o[n][0]=a[AT[n]];o[n][1]=a[AT[n]+1]}for(let i=0;i<3;i++){o.wl[i]=a[AT.wl+i];o.wr[i]=a[AT.wr+i]}for(let i=0;i<8;i++)o.ft[i]=a[AT.ft+i];return o};
export const blend=(a,b,k)=>{const A=flat(a,new Float64Array(NC)),B=flat(b,new Float64Array(NC));for(let i=0;i<NC;i++)A[i]+=(B[i]-A[i])*k;return full(A,{ax:[0,0],ay:[0,0],az:[0,0],el:[0,0],wl:[0,0,0],wr:[0,0,0],ft:new Array(8)})};
// weight: for each part [how quick, how soon it comes to rest]; pain: for a hit on 0 the head, 1 the chest, 2 the belly, 3 an arm, 4 a leg: {T, K:(t,side)=>what is added}
export function makeBody({weight,pain,kick}){
 const x=new Float64Array(NC),v=new Float64Array(NC),T=new Float64Array(NC),F=new Float64Array(NC),Z=new Float64Array(NC),out={ax:[0,0],ay:[0,0],az:[0,0],el:[0,0],wl:[0,0,0],wr:[0,0,0],ft:new Array(8).fill(0)},hurts=[];let fresh=true,last=-9,clock=0;
 for(let i=0;i<NC;i++){const w=weight[G[i]]||weight.trunk;F[i]=w[0];Z[i]=w[1]}
 return{get x(){return x},fresh(){fresh=true;hurts.length=0},set(p){flat(p,x);v.fill(0);fresh=false},
  // n names a value, a its push
  push(o){for(const n in o){const q=o[n];if(Array.isArray(q))q.forEach((e,i)=>v[AT[n]+i]+=e);else v[AT[n]]+=q}},
  // the hit of this moment, if there was one (game.js leaves it in z.hz)
  feel(z){const h=z.hz;if(!h)return null;z.hz=null;if(clock-last<.16)return null;last=clock;const P=pain[h.p]||pain[1];if(hurts.length>1)hurts.shift();hurts.push({P,s:h.s||1,f:h.f||1,t:0});if(kick)this.push(kick(h.p,h.s||1,h.f||1));return h},
  // hurry: more than one for the moments when he throws himself into it
  to(p,dt,hurry=1){clock+=dt;flat(p,T);for(let i=hurts.length-1;i>=0;i--){const h=hurts[i];h.t+=dt;if(h.t>h.P.T){hurts.splice(i,1);continue}flat(h.P.K(h.t,h.s,h.f),T,h.f)}
   if(fresh){x.set(T);v.fill(0);fresh=false}const n=max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<NC;i++){const w=F[i]*hurry,z=Z[i],k=1/(1+2*z*w*h);for(let q=0;q<n;q++){v[i]=(v[i]+w*w*(T[i]-x[i])*h)*k;x[i]+=v[i]*h}}
   const o=full(x,out);o.jaw=max(0,o.jaw);o.kneel=cl(o.kneel);o.seat=cl(o.seat);o.ex=p.ex||null;return o}}}
// what hangs on him: n strands, each a damped swing that lags behind the body. set(i, where it wants to be), then step
export function strands(n,K=70,C=6){const a=Array.from({length:n},()=>[0,0,0]),v=Array.from({length:n},()=>[0,0,0]);return{a,step(dt,want){const h=min(dt,.033);for(let i=0;i<n;i++){const w=want(i);for(let j=0;j<3;j++){v[i][j]+=((w[j]-a[i][j])*K-v[i][j]*C)*h;a[i][j]=cl(a[i][j]+v[i][j]*h,-1.6,1.6)}}return a}}}
// one step of a walk: ph the phase of foes.js, c where the left foot stands in the middle of its time on the ground. side: over which leg he is (-1 left), dip: just after a foot came down
export const stride=(ph,du=.62)=>{const a=2*PI*(ph-du/2);return{side:-cos(a),swing:sin(a),dip:max(0,cos(2*(2*PI*ph-.75)))**2,rise:-cos(2*(2*PI*ph-.75))}};
export {sm,cl};
