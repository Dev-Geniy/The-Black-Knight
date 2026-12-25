// ===== the pace of a computer: which level of picture it can hold without losing smoothness.
// One late frame means nothing: loading, a new wave or another window. Only a few seconds of steady lateness bring the level down,
// and when there is room again the level comes back, though it never climbs twice to a level that was too heavy.
export class Pace{constructor(R,o){this.R=R;this.o=o;this.l=[];this.wait=8000;this.bad=this.good=this.tick=0;this.cap=9;this.trial=0;this.gpu=0;this.calm=7000;this.q=[];this.free=[];this.g=R.getContext();this.e=this.g.getExtension('EXT_disjoint_timer_query_webgl2')}
 reset(){this.o.relax(true);this.l.length=0;this.wait=5000;this.bad=this.good=0;this.cap=9;this.trial=0;this.back=3;this.long=0}
 // how long the video card itself works on a frame, where the browser tells it
 open(){const g=this.g,e=this.e;this.now=null;if(!e||this.q.length>3||(this.n=(this.n||0)+1)%4)return;const q=this.free.pop()||g.createQuery();g.beginQuery(e.TIME_ELAPSED_EXT,q);this.now=q}
 close(){const g=this.g,e=this.e;if(!e)return;if(this.now){g.endQuery(e.TIME_ELAPSED_EXT);this.q.push(this.now);this.now=null}const q=this.q[0];if(q&&g.getQueryParameter(q,g.QUERY_RESULT_AVAILABLE)){this.q.shift();this.free.push(q);const t=g.getQueryParameter(q,g.QUERY_RESULT)/1e6;if(!g.getParameter(e.GPU_DISJOINT_EXT)&&t<400)this.gpu+=(t-this.gpu)*(this.gpu?.08:1)}}
 frame(raw,playing){const o=this.o,l=this.l;if(!playing){l.length=0;this.wait=Math.max(this.wait,2500);return}// one very long frame is a hitch, many in a row are a computer that cannot cope
  if(raw>240){this.long=(this.long||0)+1;if(this.long<4){l.length=0;this.wait=Math.max(this.wait,1500);return}raw=240;this.wait=0}else this.long=0;if(!o.level())this.wait=Math.min(this.wait,2500);if(this.wait>0){this.wait-=raw;return}
  l.push(raw);if(l.length>90)l.shift();const lv=this.o.level();
  // the fastest level is for the slowest computers: there a second of lateness is enough, and the step is as big as the lateness
  if(!lv&&l.length>=8){const e=l.slice(-8).sort((a,b)=>a-b),t=(e[2]+e[3]+e[4]+e[5])/4;this.slow=t>28?(this.slow||0)+raw:0;if(this.slow>900){this.slow=0;if((!this.gpu||this.gpu>t*.5)&&o.soften(Math.min(.85,Math.max(.5,22/t)))){this.calm=Math.max(this.calm,3e4);l.length=0;this.wait=700;this.bad=this.good=0;return}}}
  if(l.length<45||(this.tick+=raw)<250)return;const d=this.tick;this.tick=0;
  // the usual frame without the worst tenth
  const s=[...l].sort((a,b)=>a-b),n=Math.floor(s.length*.9);let m=0;for(let i=0;i<n;i++)m+=s[i];m/=n;this.ms=m;const card=!this.gpu||this.gpu>m*.5;
  if(m>22!==o.lazy())o.lazy(m>22);this.bad=m>25?this.bad+d*(m>40?1.7:1):Math.max(0,this.bad-d*2);this.good=m<18.2?this.good+d:0;if(this.trial>0)this.trial-=d;
  // the card is the one that is late on a high level: first goes what the eye misses least, at any choice of the player
  this.heavy=lv>1&&m>19&&this.gpu>14?(this.heavy||0)+d:0;
  const rest=(t=2500)=>{l.length=0;this.wait=t;this.bad=this.good=0};
  // a level picked by the player stays, but the card gets fewer points to draw: at 14 frames a second at once, not after a long wait
  const hand=!o.auto();if(this.heavy>4000&&m<45||this.bad>(m>45?1500:4000)&&lv>0&&card&&(hand||m<45)){this.heavy=0;if(o.relax(false,Math.min(.8,Math.max(.4,20/m)))){rest(1500);return}}
  if(this.bad>4000){// the card is not to blame: a poorer picture would not help, the level only goes as far as it eases the rest
   if(!lv){if(card&&o.soften()){this.calm=Math.min(12e4,this.calm*2);rest(1500)}else rest(6000);return}if(!o.auto()||!card&&lv<2&&m<45){rest(9000);return}if(this.trial>0)this.cap=lv-1;o.set(Math.max(0,lv-(m>45?2:1)));rest();return}
  const room=!this.gpu||this.gpu<8.5;if(lv&&this.good>12000&&room&&this.back!==0){this.good=0;this.back=(this.back??3)-1;if(o.relax('up')){rest(1200);return}}
  if(this.good>(lv||o.sharpness()>=1?40000:this.calm)&&room){if(!lv&&o.sharpness()<1){if(o.sharpen())rest(1200);else this.good=0;return}
   if(o.auto()&&lv<Math.min(this.gpu&&this.gpu<5?3:o.top(),this.cap)){this.trial=25000;o.set(lv+1);rest(3000)}else this.good=0}}
}
