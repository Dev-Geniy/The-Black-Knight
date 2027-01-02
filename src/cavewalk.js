// ===== how a man walks who was lying a minute ago: one hand on the rock, the other on his wound, the right leg is dragged. How he gets up from his belly, covers his head, and falls
const {sin,cos,PI,min,max,abs,hypot,atan2}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},mix=(a,b,k)=>a+(b-a)*k;
// k from 0 to 1: on his hands, on his knees, a hand on the thigh, up, and he sways
export const rise=(k,side,t)=>{if(k<.3)return{w:1,four:{p:mix(1.42,1.15,sm(k/.3)),y:mix(.5,.3,sm(k/.3)),limp:1},hx:.35-.3*sm(k/.3),jaw:.35};const a=sm((k-.3)/.3),b=sm((k-.58)/.42),q=side>0?1:0,ax=[-.55,-.55],az=[-.1,.1],el=[-.5,-.5];ax[q]=mix(-.5,-1.25,a);az[q]=side*mix(.1,.75,a);el[q]=mix(-.3,-.45,a);ax[1-q]=mix(-.75,-.35,b);el[1-q]=mix(-.35,-1.25,b);az[1-q]=-side*mix(.05,-.3,b);return{w:1,kneel:1-b,ax,az,el,tilt:mix(mix(.95,.5,a),.16,b)+.03*sin(t*7)*(1-b),tz:side*.1*sin(b*PI),hx:mix(.25,-.1,b),jaw:.3-.15*b}};
// o: ph the clock of the legs (b.ph), go how fast, stoop how low the vault is, side the wall he holds (-1, 1), hand its point in his own space or null, cover how far his arms are over his head, up how he looks up, jolt
export function limp(o){const {ph,go,stoop,side,hand,cover,t}=o,u=(ph+.5)%1,bad=u<.62?sin(PI*u/.62)*go:0,sw=u>=.62?sin(PI*(u-.62)/.38)*go:0,br=sin(t*2.3),q=side>0?1:0,st=max(stoop,cover*.8),sway=(1-go)*.02*sin(t*.9);
 // the bad leg is the right one: it takes the weight for a moment only, then it is dragged up on its toes
 const ft=[0,0,.04*bad,0,.035+.02*sw,0,-.1+.05*sw-.03*(1-go),.2+.35*sw],c={w:1,soft:1,tilt:.15+.62*st+.07*bad+.03*br*.4,tz:side*.05+.1*bad+sway,tx:0,ty:-.14*bad+.06*sw,hx:.1-.5*stoop+.08*bad-.75*o.up+.5*cover,jaw:.14+.06*br+.5*(o.jolt||0),y:-.04-.3*stoop-.3*cover-.065*bad+.006*br,ft,px:-.02*bad,pz:0,hr:.06*bad};
 const wound=[.14,1.02-.3*st,.16+.2*st],free=[side*-.16,1.02-.28*st,.17+.22*st];c.ax=[-.3,-.3];c.az=[-.16,.16];c.el=[-.6,-.6];c.ax[q]=-.55+.2*sin(t*1.7);c.az[q]=side*.55;c.el[q]=-.35;
 if(cover>.5){/* both arms over the head, the head between them */c.ax=[-2.35+.08*sin(t*23),-2.2+.08*sin(t*21)];c.az=[.28,-.28];c.el=[-1.95,-2.05];return c}
 c.hold={a:q?free:hand,b:q?hand:wound,d:[0,1,0],w:1-cover*2};return c}
// he falls: arms and legs look for something to hold
export const tumble=(k,t)=>({w:1,ax:[-2.3+.5*sin(t*17),-2.1+.5*sin(t*15+1)],az:[-.6,.6],el:[-.4,-.4],tilt:.4*(1-k)+.5*k,hx:-.4,jaw:1,ft:[-.08,.3,.15+.15*sin(t*14),.3,.1,.22,-.2-.15*sin(t*14),.5],y:-.25*(1-k)});
// the slab gives way under him
export const stagger=t=>({w:1,ax:[-.7+.3*sin(t*19),-.7-.3*sin(t*17)],az:[-1.15,1.15],el:[-.3,-.3],tilt:.5+.12*sin(t*13),tz:.16*sin(t*15),hx:.45,jaw:.6,y:-.3,soft:1});
// the hand on the wall stays where it was laid until it is left behind, then it is carried on to the next hold. gap(a): how far the rock is in that direction, or null
export function makeHand(){let W=null,k=0,F=null;return{get on(){return !!W},step(dt,p,yaw,side,h,gap){const loc=q=>{const dx=q[0]-p.x,dz=q[2]-p.z,c=cos(yaw),s=sin(yaw);return[dx*c-dz*s,q[1]-p.y,dx*s+dz*c]};if(W){const l=loc(W);if(l[2]<-.12||l[0]*side<.12||hypot(l[0],l[2])>.95)W=null}if(!W){let b=null;for(const a of[.95,1.25,1.55]){const d=gap(yaw+side*a,h);if(d!==null&&d<.92&&(!b||d<b[0]))b=[d,yaw+side*a]}if(!b){k=max(0,k-dt*3);if(k<=0)F=null;return F&&k>0?loc(F):null}F=F||[p.x,p.y+h*.7,p.z];W=[p.x+sin(b[1])*(b[0]-.03),p.y+h,p.z+cos(b[1])*(b[0]-.03)];k=0}
 if(!F)F=W.slice();k=min(1,k+dt*3.4);const e=1-Math.exp(-dt*11);for(let i=0;i<3;i++)F[i]+=(W[i]-F[i])*e;const l=loc(F);l[1]+=.05*sin(PI*k);return l}}}
