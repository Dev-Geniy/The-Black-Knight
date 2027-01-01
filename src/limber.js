// ===== weight and breath for the demons: whatever pose their mind asks for, the body comes to it like a body, a little past it and back; it breathes, trembles before a blow, and the head lives by itself
import {foeAnim as base} from './foes.js';
const {sin,cos,min,max,abs,PI}=Math;
// how heavy each of them is: [how fast the limbs follow, how much they go past, the breath, the twitch]
const KIN={rogach:[21,.50,1.3,.5],gornilo:[18,.62,.5,0],twoface:[21,.5,1.1,.5],weeper:[15,.42,1,.8],sixarm:[24,.52,1.1,.4],brota:[18,.5,1.5,.3],brotb:[24,.52,1.2,.5],terz:[30,.46,1.2,1.6],yester:[30,.9,.15,0],stitched:[21,.42,1.2,1.2],tailor:[30,.48,.8,1.3],maw:[26,.46,1,.7],imp:[30,.5,1.4,1],shellback:[17,.6,1.4,.2],carrier:[16,.55,1.5,.3],cauldron:[17,.55,1.6,.3],zlorada:[20,.5,1,.4],clockeater:[14,.5,.8,.2],nenaeda:[12,.4,1.5,.2],counter:[24,.5,.6,1.4],grebun:[26,.5,1.2,1],smolyan:[13,.45,1,.2]},
 DEF=[24,.55,1,.4],ONE=['tilt','ty','tz','hx','y'],TWO=['ax','ay','az','el'];
export const HELLKIND=new Set(Object.keys(KIN));
export function limber(z,dt){const c=z.cp;if(!c||dt<=0)return;const n=z.b.k.n,[w0,zt,br,tw]=KIN[n]||DEF,L=z.lb||(z.lb={x:{},v:{},s:Math.random()*99,t:0,hz:0,hn:0,hw:0}),fresh=!L.on;L.on=1;L.t+=dt;const t=L.t+L.s,N=dt>.022?2:1,e=dt/N,w=w0,k2=w*w,d=2*zt*w;
 const go=(key,to)=>{let x=L.x[key],v=L.v[key]||0;if(x===undefined||fresh){L.x[key]=to;L.v[key]=0;return to}for(let i=0;i<N;i++){v+=((to-x)*k2-v*d)*e;x+=v*e}L.x[key]=x;L.v[key]=v;return x};
 /* the blow is being gathered: the muscles shake */const ga=z.m&&z.m.visible&&z.m.t>0?1-min(1,z.m.t/(z.m.T||1)):0;L.ga=(L.ga||0)+(ga-(L.ga||0))*min(1,dt*9);const sh=.022*tw*L.ga*sin(t*61)+.012*L.ga*sin(t*37);
 const b=sin(t*(1.5+.5*br)),q={...c};
 for(const k of ONE)if(c[k]!==undefined||L.x[k])q[k]=go(k,c[k]||0);
 for(const k of TWO)if(c[k]){q[k]=[go(k+0,c[k][0]),go(k+1,c[k][1])]}
 q.tilt=(q.tilt||0)+.018*br*b;if(q.az)q.az=[q.az[0]-.022*br*b+sh,q.az[1]+.022*br*b+sh];if(q.ax)q.ax=[q.ax[0]+.02*br*sin(t*1.1)+sh,q.ax[1]+.02*br*sin(t*1.1+1.4)-sh];
 // the head: now and then it snaps aside and comes back slowly
 if((L.hw-=dt)<0){L.hw=1.2+Math.random()*3.4;L.hn=(Math.random()-.5)*.5*tw;if(Math.random()<.35)L.hn*=1.8}L.hn*=1-min(1,dt*.8);L.hz+=(L.hn-L.hz)*min(1,dt*22);q.tz=(q.tz||0)+L.hz*.35;q.ty=(q.ty||0)+L.hz*.5;q.hx=(q.hx||0)+.03*sin(t*.9)*br-.05*L.ga*tw;
 if(!q.qk)q.qk=34;z.cp=q;
 // what the skin has to know: the wounds, the blow that is coming, the blow just felt
 const f=z.b.face||(z.b.face=[0,0,0]),e_=z.own[0].emissive;f[0]+=((1-max(0,z.hp/(z.max||z.hp||1)))-f[0])*min(1,dt*3);f[1]=L.ga;f[2]=min(1,e_.r)}
export function foeAnim(z,dt,o){const c=z.cp;if(c&&!z.dead&&HELLKIND.has(z.b.k.n))limber(z,dt);base(z,dt,o);z.cp=c}
