// The war banners of the page «Битва» in the wind. The cloth itself is painted beforehand (menuart/cloth.py), here it only moves:
// folds walk from the rod down, the light follows them and the ember on the burnt edges smoulders. One canvas for all of them, drawn only while the page is open.
// Without WebGL2 the painted pictures stay where they are.
const FS=`#version 300 es
precision highp float;uniform sampler2D I;uniform vec4 B;uniform vec2 R;uniform float T,G,D,S;out vec4 O;
float h(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec4 tx(vec2 u,float b){return u.x<0.||u.x>1.||u.y<0.||u.y>1.?vec4(0):texture(I,u,b);}
void main(){
 vec2 u=(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)-B.xy)/B.zw;
 // the rod is still, below it the cloth is freer the lower it hangs
 float k=clamp((u.y-.075)/.925,0.,1.1),q=k*k,a=u.x*7.5+sin(u.y*2.6+T*.33+S)*1.1-T*.8*G+S,b=u.x*13.-u.y*3.-T*1.25*G+S*2.,g=u.x*4.+u.y*6.-T*1.5*G+S;
 u.x+=q*(.011*sin(T*.85*G+u.y*4.+S)+.006*sin(T*1.7*G-u.y*7.+S))*G;u.y+=q*(.006*sin(a)+.004*sin(b))*G;
 float sl=(cos(a)*.6+cos(b)*.4)*(.25+.75*k)+cos(g)*.35*k;sl*=step(.001,k);
 vec4 c=tx(u,-.35);c.rgb*=c.a;
 // what burns is told by its colour: nothing else on the cloth is so orange and so bright
 float e=smoothstep(.5,.85,c.r-c.b)*smoothstep(.3,.6,c.r-c.g)*smoothstep(.45,.8,c.r);
 vec3 C=c.rgb*(1.+sl*.3*(1.-e))*D;C+=c.rgb*e*(.75*n(vec2(u.x*26.+S,u.y*26.-T*1.3))+.25*sin(T*6.+u.x*40.))*1.25;
 C+=c.a*vec3(.55,.5,.6)*pow(max(sl,0.),4.)*.035*D;
 float sh=tx(u-vec2(.022,.02),4.).a*.6;O=vec4(C,c.a+(1.-c.a)*sh);}`;
export function makeFlags(host,{cards,pic}){
 const cv=document.createElement('canvas'),still=matchMedia('(prefers-reduced-motion:reduce)');cv.className='flags';cv.setAttribute('aria-hidden','true');let gl=null,U={},tex={},run=0,last=0,dead=false,t=0;const gust=new WeakMap();
 const drop=()=>{dead=true;host.classList.remove('live');cv.remove()};cv.addEventListener('webglcontextlost',drop);
 function init(){gl=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});if(!gl)return false;const P=gl.createProgram();
  for(const [k,s] of [[gl.VERTEX_SHADER,'#version 300 es\nin vec2 a;uniform vec4 B;uniform vec2 R;void main(){vec2 p=B.xy+(a*1.16-.08)*B.zw;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(P,h)}
  gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){console.warn('flags',gl.getProgramInfoLog(P));return false}
  gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);for(const u of 'BRTGDSI')U[u]=gl.getUniformLocation(P,u);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);host.prepend(cv);return true}
 function load(k){const o=tex[k]={},i=new Image();i.onload=()=>{if(dead)return;const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);o.t=x};i.src=pic(k);return o}
 function draw(now){const l=cards();if(!l.length||dead||!cv.offsetWidth){/* the page was turned: nothing of the banners may stay over the next one */run=0;if(!dead&&gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}host.classList.remove('live');return}run=requestAnimationFrame(draw);if(now-last<30)return;const dt=Math.min(.1,(now-last)/1000);last=now;t+=dt;
  const q=Math.min(devicePixelRatio||1,1.5),W=Math.round(cv.offsetWidth*q),H=Math.round(cv.offsetHeight*q),o=cv.getBoundingClientRect();if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.R,W,H);
  let ok=true;l.forEach(({el,k,lit},i)=>{const x=tex[k]||load(k);if(!x.t){ok=false;return}const r=el.getBoundingClientRect();if(r.bottom<o.top-60||r.top>o.bottom+60)return;let g=gust.get(el)||0;g+=((lit?1:0)-g)*Math.min(1,dt*4);gust.set(el,g);
   gl.bindTexture(gl.TEXTURE_2D,x.t);gl.uniform4f(U.B,(r.left-o.left)*q,(r.top-o.top)*q,r.width*q,r.height*q);gl.uniform1f(U.T,still.matches?3:t%3600);gl.uniform1f(U.S,i*2.1);gl.uniform1f(U.G,1+g*.25);gl.uniform1f(U.D,(el.classList.contains('wip')?.66:1)+g*.22);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)});
  host.classList.toggle('live',ok)}
 return()=>{if(run||dead)return;if(!gl&&!init()){drop();return}last=performance.now();run=requestAnimationFrame(draw)}}
